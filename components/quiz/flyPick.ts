import { flyGhost, ghostOf } from "../ui/ghost";

/**
 * Picking an answer with a picture (an interest's paper, an occasion's bow): the picture hops off
 * the card and into the gift box, which is being wrapped in it. Only where that box is on screen.
 */
export function flyPick(option: HTMLElement): void {
  const box = Array.from(document.querySelectorAll<HTMLElement>('[data-box-anchor="quiz"]'))
    .map((anchor) => anchor.getBoundingClientRect())
    .find((rect) => rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight);
  if (!box) return;
  const copy = ghostOf(option.querySelector<HTMLElement>("[data-pick]"));
  if (!copy) return;
  const { ghost, from } = copy;
  const dx = box.left + box.width / 2 - (from.left + from.width / 2);
  const dy = box.top + box.height * 0.45 - (from.top + from.height / 2);
  const hop = Math.min(120, 40 + Math.abs(dx) * 0.12);
  flyGhost(
    ghost,
    [
      { transform: "none", opacity: 1, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)" },
      { transform: `translate(${dx * 0.42}px, ${dy * 0.42 - hop}px) rotate(${dx > 0 ? 130 : -130}deg) scale(1.35)`, opacity: 1, offset: 0.52, easing: "cubic-bezier(0.6, 0, 0.8, 0.5)" },
      { transform: `translate(${dx}px, ${dy}px) rotate(${dx > 0 ? 320 : -320}deg) scale(0.45)`, opacity: 0.3 },
    ],
    { duration: 520 },
  );
}
