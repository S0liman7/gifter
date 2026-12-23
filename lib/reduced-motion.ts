/** True when the visitor asked for less motion. Ask when something is about to move, never during render. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
