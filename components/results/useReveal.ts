"use client";

import { useEffect, useState } from "react";
import { stageLengthMs, stageStartMs } from "@/lib/reveal";
import { scene, type RevealPlan } from "@/lib/scene";

/**
 * The results "big moment" on the page side. The 3D box and the cards read the same
 * timeline (lib/reveal.ts):
 *
 *   closed → best (the Best Match card rises out of the box) → grid (the other cards slide
 *   in) → done (the box sits in the corner)
 *
 * It plays only when the 3D box is already running when the results appear (after the
 * quiz). Without 3D (no WebGL, data saver, reduced motion) or on a shared link opened cold,
 * the cards are simply there. A click, tap or key press skips to the end.
 */

export type RevealPhase = "closed" | "best" | "grid" | "done";

type Reveal = { plan: RevealPlan; lead: number };

export function useReveal(): { phase: RevealPhase; playing: boolean; planned: boolean; gridStagger: number } {
  const [reveal] = useState<Reveal | null>(() => {
    if (typeof window === "undefined" || scene.get().mode !== "ready") return null;
    const plan = scene.planReveal();
    return { plan, lead: Math.max(0, plan.start - performance.now()) };
  });
  const [phase, setPhase] = useState<RevealPhase>(reveal ? "closed" : "done");

  useEffect(() => {
    if (!reveal) return;
    const { plan, lead } = reveal;
    scene.startReveal(plan);
    const at = (ms: number, next: RevealPhase) =>
      setTimeout(() => setPhase((current) => (current === "done" ? current : next)), lead + ms);
    const timers = [
      at(stageStartMs("best", plan.duration), "best"),
      at(stageStartMs("grid", plan.duration), "grid"),
      setTimeout(() => setPhase("done"), lead + plan.duration),
    ];
    return () => {
      timers.forEach(clearTimeout);
      scene.endReveal(plan.id);
    };
  }, [reveal]);

  const playing = phase !== "done";

  useEffect(() => {
    if (!playing) return;
    const skip = () => {
      scene.skipReveal();
      setPhase("done");
    };
    window.addEventListener("pointerdown", skip, true);
    window.addEventListener("keydown", skip, true);
    window.addEventListener("wheel", skip, { capture: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", skip, true);
      window.removeEventListener("keydown", skip, true);
      window.removeEventListener("wheel", skip, true);
    };
  }, [playing]);

  // Seconds between grid cards sliding in: about half the grid stage, spread over the cards.
  const gridStagger = reveal ? Math.min(0.07, stageLengthMs("grid", reveal.plan.duration) / 1000 / 12) : 0;
  return { phase, playing, planned: reveal !== null, gridStagger };
}
