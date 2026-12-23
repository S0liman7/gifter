import { scene } from "@/lib/scene";
import { flyGhost, ghostOf } from "../ui/ghost";

/**
 * "Save": a copy of the card shrinks and flies into the corner box, which then bounces and
 * shows the new count. The real card stays where it is. Without the corner box on screen,
 * or with reduced motion, the box just bounces.
 */
export function flyToDock(card: HTMLElement | null): void {
  const dock = document.querySelector<HTMLElement>('[data-box-anchor="dock"]');
  const to = dock?.getBoundingClientRect();
  const copy = to && to.width > 0 ? ghostOf(card) : null;
  if (!to || !copy) {
    scene.pulseSaved();
    return;
  }
  const { ghost, from } = copy;
  ghost.style.boxShadow = "0 18px 40px -18px color-mix(in srgb, var(--wrap-dark) 60%, transparent)";

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const end = Math.max(0.04, (to.width * 0.42) / from.width);
  flyGhost(
    ghost,
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      // A small lift first, like picking the card up, then a quick flight into the box.
      { transform: `translate(${dx * 0.08}px, ${dy * 0.08 - 26}px) scale(0.86)`, opacity: 1, offset: 0.28 },
      { transform: `translate(${dx}px, ${dy}px) scale(${end})`, opacity: 0.35 },
    ],
    { duration: 640, easing: "cubic-bezier(0.55, 0, 0.25, 1)" },
    () => scene.pulseSaved(),
  );
}
