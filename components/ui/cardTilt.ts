import type { PointerEvent } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";

/**
 * Light CSS 3D tilt on cards, toward the mouse, at most 6 degrees (see .card-tilt in
 * globals.css). Mouse only: touch scrolling never tilts. Off with reduced motion.
 */

export const MAX_TILT_DEG = 6;

export function tiltMove(event: PointerEvent<HTMLElement>): void {
  if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
  const element = event.currentTarget;
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const x = Math.min(0.5, Math.max(-0.5, (event.clientX - rect.left) / rect.width - 0.5));
  const y = Math.min(0.5, Math.max(-0.5, (event.clientY - rect.top) / rect.height - 0.5));
  element.style.setProperty("--tilt-y", `${(x * 2 * MAX_TILT_DEG).toFixed(2)}deg`);
  element.style.setProperty("--tilt-x", `${(-y * 2 * MAX_TILT_DEG).toFixed(2)}deg`);
  // Wide cards get a deeper perspective so the same angle does not look stronger.
  element.style.setProperty("--tilt-p", `${Math.round(Math.max(900, rect.width * 1.8))}px`);
  element.dataset.tilting = "";
}

export function tiltLeave(event: PointerEvent<HTMLElement>): void {
  const element = event.currentTarget;
  element.style.setProperty("--tilt-x", "0deg");
  element.style.setProperty("--tilt-y", "0deg");
  delete element.dataset.tilting;
}
