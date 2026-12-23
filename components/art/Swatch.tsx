import { cssWrap } from "@/lib/look";
import { PAPER } from "@/lib/theme";
import type { Interest } from "@/lib/types";
import { MOTIFS } from "./motifs";

/**
 * A piece of one interest's wrapping paper, filling its nearest positioned parent. The 3D box
 * uses the same paper and motif, so a swatch is a true sample. `id` must be unique on the page.
 */
export function Swatch({
  interest,
  id,
  size = 1,
  className = "",
}: {
  interest: Interest | "plain";
  id: string;
  size?: number;
  className?: string;
}) {
  const { paper, motif } = PAPER[interest];
  const cell = 44 * size;
  const spot = (x: number, y: number) => `translate(${x * cell} ${y * cell}) rotate(-8) scale(${size}) translate(-12 -12)`;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`absolute inset-0 size-full ${className}`}
      style={{ background: cssWrap(paper), color: cssWrap(motif) }}
    >
      <defs>
        <pattern
          id={id}
          width={cell * 2}
          height={cell * 2}
          patternUnits="userSpaceOnUse"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g transform={spot(0.5, 0.5)}>
            {MOTIFS[interest]}
          </g>
          <g transform={spot(1.5, 1.5)}>{MOTIFS[interest]}</g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
