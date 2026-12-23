"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";

/**
 * Smooth re-ordering for a list (FLIP): call `capture()` just before the order changes; after
 * the next render each child glides from where it was to where it is now. Children need a
 * `data-flip` id. With reduced motion they simply jump. A gliding child has `data-gliding`, so
 * effects that follow its place on the page wait until it has arrived (see .draws-item).
 */
export function useFlip(container: RefObject<HTMLElement | null>): () => void {
  const before = useRef<Map<string, DOMRect> | null>(null);

  // Called from event handlers only (never during render).
  const capture = () => {
    const element = container.current;
    if (!element) return;
    before.current = new Map(
      (Array.from(element.children) as HTMLElement[]).map((child) => [child.dataset.flip ?? "", child.getBoundingClientRect()]),
    );
  };

  useLayoutEffect(() => {
    const from = before.current;
    before.current = null;
    const element = container.current;
    if (!from || !element || prefersReducedMotion()) return;
    for (const child of Array.from(element.children) as HTMLElement[]) {
      const start = from.get(child.dataset.flip ?? "");
      if (!start || typeof child.animate !== "function") continue;
      const end = child.getBoundingClientRect();
      const dx = start.left - end.left;
      const dy = start.top - end.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      // A spring-like curve with a small overshoot, never linear.
      const glide = child.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }], {
        duration: 520,
        easing: "cubic-bezier(0.34, 1.25, 0.64, 1)",
      });
      child.dataset.gliding = "";
      const arrived = () => {
        delete child.dataset.gliding;
      };
      glide.onfinish = arrived;
      glide.oncancel = arrived;
    }
  });

  return capture;
}
