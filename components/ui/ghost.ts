import { prefersReducedMotion } from "@/lib/reduced-motion";

const REFERENCES = ["fill", "stroke", "clip-path", "mask", "filter"] as const;

/**
 * A copy of an element that lies exactly on top of it and can fly over the page on its own, while
 * the real one stays, moves or is gone already. Screen readers, focus and clicks never see it.
 * Null with reduced motion, or when the element is not on the page.
 */
export function ghostOf(element: HTMLElement | null | undefined): { ghost: HTMLElement; from: DOMRect } | null {
  if (!element || prefersReducedMotion() || typeof element.animate !== "function") return null;
  const from = element.getBoundingClientRect();
  if (from.width === 0 || from.height === 0) return null;

  const ghost = element.cloneNode(true) as HTMLElement;
  // Ids stay unique on the page, and the patterns inside the drawings keep working in the copy
  // even after the original is removed.
  ghost.removeAttribute("id");
  ghost.querySelectorAll("[id]").forEach((child) => (child.id = `ghost-${child.id}`));
  for (const name of REFERENCES) {
    ghost.querySelectorAll(`[${name}^="url(#"]`).forEach((child) => {
      child.setAttribute(name, child.getAttribute(name)!.replace("url(#", "url(#ghost-"));
    });
  }
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  ghost.removeAttribute("data-tilting");
  ghost.style.setProperty("--tilt-x", "0deg");
  ghost.style.setProperty("--tilt-y", "0deg");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: "0",
    zIndex: "40",
    pointerEvents: "none",
  });
  document.body.appendChild(ghost);
  return { ghost, from };
}

/** Plays a ghost's one animation and takes it off the page afterwards, whatever happens. */
export function flyGhost(ghost: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions, done?: () => void): void {
  const animation = ghost.animate(frames, { fill: "forwards", ...options });
  const end = () => {
    ghost.remove();
    done?.();
  };
  animation.onfinish = end;
  animation.oncancel = end;
}
