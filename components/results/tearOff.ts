import { flyGhost, ghostOf } from "../ui/ghost";

/**
 * "Not for them" and "Remove": a copy of the card comes loose at one corner, swings and drops off
 * the page. The list has already changed underneath; nothing waits for it. Call this just before
 * the card goes away.
 */
export function tearOff(card: HTMLElement | null): void {
  const copy = ghostOf(card);
  if (!copy) return;
  const { ghost, from } = copy;
  // It hangs on the corner nearest the middle of the page, so it always swings outwards.
  const side = from.left + from.width / 2 > window.innerWidth / 2 ? 1 : -1;
  ghost.style.transformOrigin = side > 0 ? "6% 4%" : "94% 4%";
  ghost.style.boxShadow = "0 18px 40px -18px color-mix(in srgb, var(--wrap-dark) 60%, transparent)";
  flyGhost(
    ghost,
    [
      { transform: "none", opacity: 1, easing: "cubic-bezier(0.5, 0, 0.6, 1)" },
      { transform: `rotate(${side * 9}deg)`, opacity: 1, offset: 0.34, easing: "ease-in-out" },
      { transform: `rotate(${side * 6}deg)`, opacity: 1, offset: 0.48, easing: "cubic-bezier(0.6, 0, 1, 0.7)" },
      { transform: `translate(${side * 40}px, ${Math.max(260, window.innerHeight - from.top)}px) rotate(${side * 22}deg)`, opacity: 0.2 },
    ],
    { duration: 720 },
  );
}
