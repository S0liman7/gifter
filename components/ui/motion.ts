import { prefersReducedMotion } from "@/lib/reduced-motion";

/** Small helpers for one-off animations started from code. Everything else lives in app/motion.css. */

/** Shakes an element like a present somebody is curious about. */
export function rattle(element: Element | null | undefined): void {
  if (!element || prefersReducedMotion() || typeof element.animate !== "function") return;
  element.animate(
    [
      { transform: "none" },
      { transform: "translateY(-7%) rotate(-3deg)", offset: 0.18 },
      { transform: "translateY(0) rotate(3deg) scale(1.03, 0.96)", offset: 0.38 },
      { transform: "translateY(-3%) rotate(-2deg)", offset: 0.58 },
      { transform: "translateY(0) rotate(1deg) scale(1.01, 0.98)", offset: 0.78 },
      { transform: "none" },
    ],
    { duration: 620, easing: "ease-out" },
  );
}

const HEART = "M12 20.5C5 15.5 3 12 3 8.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.8c0 3.2-2 6.7-9 11.7z";
const BURST_COLORS = ["vivid", "mid", "deep", "metal"] as const;

/** A handful of small paper hearts jumping out of an icon ("Love it"). */
export function heartBurst(icon: Element | null | undefined, amount = 9): void {
  if (!icon || prefersReducedMotion() || typeof icon.animate !== "function") return;
  const rect = icon.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = `position:fixed;z-index:45;pointer-events:none;left:${rect.left + rect.width / 2}px;top:${rect.top + rect.height / 2}px`;
  document.body.appendChild(layer);
  let left = amount;
  for (let i = 0; i < amount; i++) {
    const heart = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    heart.setAttribute("viewBox", "0 0 24 24");
    const size = 10 + (i % 3) * 4;
    heart.style.cssText = `position:absolute;width:${size}px;height:${size}px;left:${-size / 2}px;top:${-size / 2}px;fill:var(--wrap-${BURST_COLORS[i % BURST_COLORS.length]})`;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", HEART);
    heart.appendChild(path);
    layer.appendChild(heart);
    // Fanned out upwards, each with its own reach, then sinking a little like paper does.
    const angle = Math.PI * (1.08 + (0.84 * i) / (amount - 1));
    const reach = 38 + ((i * 17) % 26);
    const x = Math.cos(angle) * reach;
    const y = Math.sin(angle) * reach;
    const turn = (i % 2 ? 1 : -1) * (20 + i * 6);
    const animation = heart.animate(
      [
        { transform: "scale(0)", opacity: 1, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)" },
        { transform: `translate(${x}px, ${y}px) rotate(${turn}deg)`, opacity: 1, offset: 0.45, easing: "ease-in" },
        { transform: `translate(${x * 1.15}px, ${y + 26}px) rotate(${turn * 1.8}deg) scale(0.7)`, opacity: 0 },
      ],
      { duration: 820 + (i % 3) * 90, fill: "forwards" },
    );
    animation.onfinish = () => {
      left -= 1;
      if (left === 0) layer.remove();
    };
  }
}
