"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { scene, useScene, type FallbackReason } from "@/lib/scene";

/** The 3D scene, loaded in the browser only and only when it is wanted. */
const SceneCanvas = dynamic(() => import("./SceneCanvas"), { ssr: false, loading: () => null });

/** How long after the page settles the 3D box loads by itself if nobody has touched the page. */
const IDLE_LOAD_MS = 2500;
const STORAGE_KEY = "gifter:box3d";

/**
 * Why the flat SVG box should stay, or null when the 3D box may load: reduced motion, data saver,
 * or turned off (`?box=flat`, kept for this browser). WebGL is checked later, see `hasWebGL`.
 */
export function fallbackReason(): FallbackReason | null {
  try {
    const param = new URLSearchParams(window.location.search).get("box");
    if (param === "flat") window.localStorage.setItem(STORAGE_KEY, "off");
    if (param === "3d") window.localStorage.removeItem(STORAGE_KEY);
    if (window.localStorage.getItem(STORAGE_KEY) === "off") return "turned-off";
  } catch {
    // Storage blocked: ignore the switch.
  }
  if (prefersReducedMotion()) return "reduced-motion";
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData || window.matchMedia("(prefers-reduced-data: reduce)").matches) return "save-data";
  return null;
}

/**
 * Creating a WebGL context can block a slow phone for 100 ms or more, so this runs only when the
 * 3D box is about to load, never while the page itself is starting.
 */
function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const context = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Runs `work` in the next quiet moment. Returns a function that cancels it. */
function whenIdle(work: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(work, { timeout: 400 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(work, 50);
  return () => window.clearTimeout(id);
}

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Mounted once in the root layout. Text, buttons and the SVG box work from the first paint;
 * the 3D box loads after the first interaction (or a short idle moment) and takes over.
 * A page without a box (gift edits, saved, about, privacy) never loads it: the 3D code waits
 * until the visitor reaches a page that shows one.
 */
export function SceneRoot() {
  const [load, setLoad] = useState(false);
  const mode = useScene((state) => state.mode);
  const reason = useScene((state) => state.reason);

  useEffect(() => {
    const reason = fallbackReason();
    if (reason) {
      scene.setMode("svg", reason);
      return;
    }
    const events = ["pointerdown", "pointermove", "keydown", "touchstart", "wheel", "scroll"] as const;
    let timer = 0;
    let started = false;
    let touched = false;
    let anchorsVersion = -1;
    let cancelCheck = () => {};

    const stop = () => {
      events.forEach((name) => window.removeEventListener(name, onTouch));
      window.clearTimeout(timer);
    };
    const start = () => {
      if (started) return;
      started = true;
      stop();
      cancelCheck = whenIdle(() => {
        if (hasWebGL()) setLoad(true);
        else scene.setMode("svg", "no-webgl");
      });
    };
    /** Decides when to load: right away once the visitor has used the page, otherwise after a quiet moment. */
    const plan = () => {
      window.clearTimeout(timer);
      if (started || scene.anchors().length === 0) return;
      if (touched) start();
      else if (document.readyState === "complete") timer = window.setTimeout(start, IDLE_LOAD_MS);
    };
    function onTouch() {
      touched = true;
      events.forEach((name) => window.removeEventListener(name, onTouch));
      plan();
    }
    const onScene = () => {
      const next = scene.get();
      // A page can ask for the 3D box right away (the /dev/box page).
      if (next.requested) start();
      else if (next.anchorsVersion !== anchorsVersion) {
        anchorsVersion = next.anchorsVersion;
        plan();
      }
    };

    events.forEach((name) => window.addEventListener(name, onTouch, { passive: true }));
    if (document.readyState !== "complete") window.addEventListener("load", plan, { once: true });
    const stopScene = scene.subscribe(onScene);
    queueMicrotask(onScene);

    // Turning on "reduce motion" later switches back to the flat box.
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      if (query.matches) {
        started = true; // nothing below may load the 3D box any more
        stop();
        cancelCheck();
        setLoad(false);
        scene.setMode("svg", "reduced-motion");
      }
    };
    query.addEventListener("change", onChange);
    return () => {
      started = true;
      stop();
      cancelCheck();
      stopScene();
      window.removeEventListener("load", plan);
      query.removeEventListener("change", onChange);
    };
  }, []);

  useEffect(() => {
    if (load && scene.get().mode === "svg" && !scene.get().reason) scene.setMode("loading");
  }, [load]);

  // A lost WebGL context or a crash puts the flat box back.
  const failed = mode === "svg" && reason === "failed";
  if (!load || failed) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[25]">
      <SceneBoundary onError={() => scene.setMode("svg", "failed")}>
        <SceneCanvas />
      </SceneBoundary>
    </div>
  );
}
