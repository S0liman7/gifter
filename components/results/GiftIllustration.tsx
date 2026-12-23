import { illustrationColors } from "@/lib/theme";
import type { Gift } from "@/lib/types";
import { artDrawing, artFor } from "../art/kinds";
import { MOTIFS } from "../art/motifs";

/**
 * Custom illustration for a gift: a sheet of its interest's wrapping paper with a round label,
 * and a line drawing of the kind of item on it. No product photos are used.
 */
export function GiftIllustration({ gift, className = "" }: { gift: Gift; className?: string }) {
  const interest = gift.interests[0];
  const { background, motif, disc, line } = illustrationColors(interest);
  const patternId = `tile-${gift.id}`;
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true" focusable="false" className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={patternId} width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(-10)">
          <g
            fill="none"
            stroke={motif}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ color: motif }}
            opacity="0.75"
          >
            <g transform="translate(4 4) scale(0.66)">{MOTIFS[interest ?? "plain"]}</g>
            <g transform="translate(27 27) scale(0.66)">{MOTIFS[interest ?? "plain"]}</g>
          </g>
        </pattern>
      </defs>
      <rect width="160" height="120" fill={background} />
      <rect width="160" height="120" fill={`url(#${patternId})`} />
      <circle cx="80" cy="60" r="35" fill={disc} />
      <circle cx="80" cy="60" r="31.8" fill="none" stroke={line} strokeOpacity="0.28" strokeWidth="0.8" />
      <g
        className="item-lines"
        transform="translate(58.9 38.9) scale(0.88)"
        fill="none"
        stroke={line}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ color: line }}
      >
        {artDrawing(artFor(gift))}
      </g>
    </svg>
  );
}
