import type { WrapName } from "@/config/site";
import type { BowShape } from "@/lib/box";
import { cssWrap } from "@/lib/look";
import { isLightWrap } from "@/lib/theme";

/** Fine line around ribbons and in their folds: dark on light ribbons, light on dark ones. */
export function ribbonEdge(ribbon: WrapName) {
  return {
    stroke: cssWrap(isLightWrap(ribbon) ? "dark" : "pale"),
    strokeOpacity: isLightWrap(ribbon) ? 0.3 : 0.4,
    strokeWidth: 1.5,
    strokeLinejoin: "round" as const,
  };
}

const NEEDLES = 10;
const SPRIG = 62;

/** A twig along +x with needles on both sides: long near the bow, short at the tip. */
const TWIG = [
  `M2 0Q${SPRIG / 2} -3 ${SPRIG} 1`,
  ...Array.from({ length: NEEDLES * 2 }, (_, i) => {
    const t = (Math.floor(i / 2) + 0.6) / NEEDLES;
    const side = i % 2 ? 1 : -1;
    const x = 6 + (SPRIG - 8) * t;
    const y = -3 * Math.sin(Math.PI * t);
    const size = 14 * (1 - 0.6 * t);
    return `M${x.toFixed(1)} ${y.toFixed(1)}l${(size * 0.82).toFixed(1)} ${(side * size * 0.6).toFixed(1)}`;
  }),
].join("");

/** Evergreen sprig with white berries, tucked under the bow. Shown only in looks with `sprig: true` (--sprig). */
function Sprig({ color }: { color: WrapName }) {
  const berry = { fill: cssWrap("pale"), stroke: cssWrap("dark"), strokeOpacity: 0.35, strokeWidth: 1.2 };
  return (
    <g style={{ display: "var(--sprig)" }}>
      <g fill="none" stroke={cssWrap(color)} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d={TWIG} transform="rotate(21)" />
        <path d={TWIG} transform="rotate(-157) scale(0.94)" />
      </g>
      <circle cx="21" cy="16" r="4.4" {...berry} />
      <circle cx="29" cy="11" r="3.6" {...berry} />
      <circle cx="-23" cy="-17" r="4" {...berry} />
    </g>
  );
}

/**
 * One bow per occasion (and a simple one for "no occasion yet"), drawn around (0, 0) = the knot.
 * Up is negative y. `ribbon` is a gift-box color name from config/site.ts. `sprig` is the green of
 * the evergreen sprig under it (left out on tiny bows).
 */
export function Bow({ bow, ribbon, sprig }: { bow: BowShape; ribbon: WrapName; sprig?: WrapName }) {
  return (
    <g>
      {sprig ? <Sprig color={sprig} /> : null}
      <Loops bow={bow} ribbon={ribbon} />
    </g>
  );
}

function Loops({ bow, ribbon }: { bow: BowShape; ribbon: WrapName }) {
  const color = cssWrap(ribbon);
  const charm = cssWrap(ribbon === "mid" ? "deep" : "mid");
  const edge = ribbonEdge(ribbon);

  switch (bow) {
    case "plain":
      return (
        <g>
          <path d="M-3 3 L-24 25 L-15 26 L-11 33 L3 7 Z" fill={color} {...edge} />
          <path d="M3 3 L24 25 L15 26 L11 33 L-3 7 Z" fill={color} {...edge} />
          <path d="M0 0 C-12 -24 -45 -25 -41 -4 C-38 8 -14 4 0 0 Z" fill={color} {...edge} />
          <path d="M0 0 C12 -24 45 -25 41 -4 C38 8 14 4 0 0 Z" fill={color} {...edge} />
          <path d="M-8 -3 C-16 -15 -31 -16 -31 -6" fill="none" {...edge} />
          <path d="M8 -3 C16 -15 31 -16 31 -6" fill="none" {...edge} />
          <rect x="-8" y="-8" width="16" height="15" rx="5" fill={color} {...edge} />
        </g>
      );
    case "birthday":
      return (
        <g>
          <path d="M-4 4 L-19 31 L-11.5 28 L-8.5 35 L4 7 Z" fill={color} {...edge} />
          <path d="M4 4 L19 31 L11.5 28 L8.5 35 L-4 7 Z" fill={color} {...edge} />
          <path d="M0 0 C-10 -27 -47 -31 -41 -6 C-37 6 -14 4 0 0 Z" fill={color} {...edge} />
          <path d="M0 0 C10 -27 47 -31 41 -6 C37 6 14 4 0 0 Z" fill={color} {...edge} />
          <path d="M-7 -3 C-14 -18 -32 -21 -31 -9" fill="none" {...edge} />
          <path d="M7 -3 C14 -18 32 -21 31 -9" fill="none" {...edge} />
          <rect x="-8.5" y="-8" width="17" height="15" rx="5" fill={color} {...edge} />
        </g>
      );
    case "graduation":
      return (
        <g>
          <path d="M0 0 C-12 -18 -42 -20 -38 -4 C-35 6 -14 4 0 0 Z" fill={color} {...edge} />
          <path d="M0 0 C12 -18 42 -20 38 -4 C35 6 14 4 0 0 Z" fill={color} {...edge} />
          <path d="M5 3 C17 8 22 17 24 27" fill="none" stroke={charm} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M19.5 27 h9 l3.5 15 h-16 z" fill={charm} />
          <path d="M20 31 h8" stroke={cssWrap("dark")} strokeWidth={1.5} />
          <rect x="-8" y="-7" width="16" height="13" rx="4.5" fill={color} {...edge} />
        </g>
      );
    case "wedding":
      return (
        <g>
          <path d="M0 0 C-6 -30 -40 -40 -42 -16 C-43 -4 -18 0 0 0 Z" fill={color} {...edge} />
          <path d="M0 0 C6 -30 40 -40 42 -16 C43 -4 18 0 0 0 Z" fill={color} {...edge} />
          <path d="M0 0 C-4 -20 -26 -24 -27 -9 C-27 -1 -12 0 0 0 Z" fill={color} {...edge} />
          <path d="M0 0 C4 -20 26 -24 27 -9 C27 -1 12 0 0 0 Z" fill={color} {...edge} />
          <path d="M-3 4 L-14 30 M3 4 L14 30" {...edge} strokeWidth={5} strokeLinecap="round" />
          <path d="M-3 4 L-14 30 M3 4 L14 30" stroke={color} strokeWidth={3} strokeLinecap="round" />
          <circle cx="0" cy="-1" r="6.5" fill={color} {...edge} />
          <circle cx="0" cy="-1" r="2.5" fill={charm} />
        </g>
      );
    case "new-home":
      return (
        <g fill="none" stroke={color} strokeWidth={3} strokeLinecap="round">
          <path d="M0 0 C-8 -18 -30 -20 -28 -6 C-26 3 -10 2 0 0" />
          <path d="M0 0 C8 -18 30 -20 28 -6 C26 3 10 2 0 0" />
          <path d="M-2 2 L-10 22 M2 2 L6 24" />
          <circle cx="7" cy="30" r="5.5" stroke={charm} strokeWidth={3} />
          <path d="M7 35.5 V50 M7 44 h4.5 M7 48 h3.5" stroke={charm} strokeWidth={3} />
          <circle cx="0" cy="0" r="3.5" fill={color} stroke="none" />
        </g>
      );
    case "thank-you": {
      const petals = Array.from({ length: 10 }, (_, i) => {
        const angle = (i / 10) * Math.PI * 2;
        return { x: Math.cos(angle) * 14, y: Math.sin(angle) * 14 - 8 };
      });
      return (
        <g>
          <path d="M-4 4 L-13 30 L-6 27 L-3 33 L3 6 Z" fill={color} {...edge} />
          <path d="M4 4 L13 30 L6 27 L3 33 L-3 6 Z" fill={color} {...edge} />
          {petals.map((p, i) => (
            <circle key={i} cx={p.x.toFixed(2)} cy={p.y.toFixed(2)} r="8.5" fill={color} {...edge} />
          ))}
          <circle cx="0" cy="-8" r="9" fill={cssWrap(ribbon === "pale" ? "mid" : "pale")} {...edge} />
          <circle cx="0" cy="-8" r="4" fill={color} />
        </g>
      );
    }
    case "just-because":
      return (
        <g fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round">
          <path d="M-2 -2 C-14 -16 -30 -8 -24 2 C-19 10 -8 2 -14 -4 C-19 -9 -34 -4 -38 6 C-41 14 -32 20 -28 12" />
          <path d="M2 -2 C14 -16 30 -8 24 2 C19 10 8 2 14 -4 C19 -9 34 -4 38 6 C41 14 32 20 28 12" />
          <path d="M-2 4 C-6 14 -2 20 -8 28 M2 4 C6 14 2 20 8 28" strokeWidth={3.5} />
          <rect x="-7" y="-7" width="14" height="12" rx="4" fill={color} stroke="none" />
        </g>
      );
  }
}
