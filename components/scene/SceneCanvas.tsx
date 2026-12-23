"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { Mesh } from "three";
import { scene } from "@/lib/scene";
import { useLook } from "@/lib/useLook";
import { buildParts } from "./build";
import { Confetti } from "./Confetti";
import { CAMERA_FOV, GiftBox3D } from "./GiftBox3D";
import { sceneLight } from "./light";
import { materials } from "./materials";
import { trackPointer } from "./pointer";

/** Pixel ratio between 1 and 1.75; lowered when frames get slow. */
const MAX_DPR = 1.75;

/**
 * The one canvas for the whole site. It covers the window, is hidden from assistive
 * technology, never takes taps or scrolling (pointer-events: none) and draws only when
 * something moves (frameloop "demand").
 */
export default function SceneCanvas() {
  const [maxDpr] = useState(() => Math.min(MAX_DPR, Math.max(1, window.devicePixelRatio || 1)));
  const [dpr, setDpr] = useState(maxDpr);
  const light = sceneLight(useLook());

  return (
    <Canvas
      frameloop="demand"
      dpr={dpr}
      flat
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: CAMERA_FOV, position: [0, 0, 1000], near: 1, far: 6000 }}
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <PerformanceMonitor
        flipflops={3}
        onIncline={() => setDpr(maxDpr)}
        onDecline={() => setDpr(1)}
        onFallback={() => setDpr(1)}
      />
      <hemisphereLight args={[light.sky, light.ground, light.ambient]} />
      <directionalLight color={light.key} intensity={light.keyStrength} position={[-0.55, 1, 0.55]} />
      <GiftBox3D />
      <Confetti />
      <SceneEvents />
      <Warmup />
    </Canvas>
  );
}

/** Redraws on scroll, resize, pointer moves and scene changes; gives up cleanly if WebGL is lost. */
function SceneEvents() {
  const invalidate = useThree((state) => state.invalidate);
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const redraw = () => invalidate();
    window.addEventListener("scroll", redraw, { passive: true });
    window.addEventListener("resize", redraw);
    const stopPointer = trackPointer(redraw);
    const stopScene = scene.subscribe(redraw);
    const onVisible = () => {
      if (!document.hidden) invalidate();
    };
    document.addEventListener("visibilitychange", onVisible);
    // Content above an anchor can change height (fonts, notices): follow it.
    const resize = new ResizeObserver(redraw);
    resize.observe(document.body);
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      scene.setMode("svg", "failed");
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      window.removeEventListener("scroll", redraw);
      window.removeEventListener("resize", redraw);
      stopPointer();
      stopScene();
      document.removeEventListener("visibilitychange", onVisible);
      resize.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
    };
  }, [invalidate, gl]);

  return null;
}

/** Compiles the ribbon and charm shaders while the page is idle, so they never stall an animation. */
function Warmup() {
  const { gl, scene: root, camera } = useThree();

  useEffect(() => {
    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      const { satin, ceramic } = materials();
      const geometry = buildParts([{ shape: { box: [0.01, 0.01, 0.01] }, color: "#ffffff" }]);
      const meshes = [new Mesh(geometry, satin), new Mesh(geometry, ceramic)];
      for (const mesh of meshes) root.add(mesh);
      try {
        gl.compile(root, camera);
      } finally {
        for (const mesh of meshes) root.remove(mesh);
        geometry.dispose();
      }
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(run, { timeout: 1500 })
      : window.setTimeout(run, 400);
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle as number);
      else window.clearTimeout(idle as number);
    };
  }, [gl, root, camera]);

  return null;
}
