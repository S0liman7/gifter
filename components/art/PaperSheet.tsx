import { INTERESTS } from "@/lib/types";
import { MOTIFS } from "./motifs";

const COLUMN = 74;
const ROW = 66;
const SIZE = 1.3;
const COLUMNS = 7;

/**
 * Where the 14 interest motifs sit on one repeat of the paper: four rows, every other one shifted
 * by half a column, the way wrapping paper is printed. A motif on the seam is drawn on both sides.
 */
const SPOTS = Array.from({ length: 4 }, (_, row) =>
  Array.from({ length: COLUMNS + (row % 2) }, (_, column) => ({
    motif: INTERESTS[((column % COLUMNS) + (row % 2) * COLUMNS + (row > 1 ? 3 : 0)) % INTERESTS.length]!,
    x: (row % 2 ? column : column + 0.5) * COLUMN,
    y: (row + 0.5) * ROW,
    turn: ((column * 37 + row * 53) % 5) * 9 - 18,
  })),
).flat();

/**
 * The site's own wrapping paper: every interest motif printed tone on tone. Fills its nearest
 * positioned parent. `id` must be unique on the page. With `print`, the pattern is rolled on
 * from left to right when the sheet appears (a cover slides away; the sheet itself is drawn once).
 */
export function PaperSheet({ id, className = "", print = false }: { id: string; className?: string; print?: boolean }) {
  return (
    <>
      <Sheet id={id} className={className} />
      {print ? <span aria-hidden="true" className="paper-cover" /> : null}
    </>
  );
}

function Sheet({ id, className }: { id: string; className: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`paper-sheet pointer-events-none absolute inset-0 -z-10 size-full text-paper-motif ${className}`}
    >
      <defs>
        {INTERESTS.map((interest) => (
          <g key={interest} id={`${id}-${interest}`}>
            {MOTIFS[interest]}
          </g>
        ))}
        <pattern
          id={id}
          width={COLUMN * COLUMNS}
          height={ROW * 4}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-14)"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {SPOTS.map(({ motif, x, y, turn }, index) => (
            <use
              key={index}
              href={`#${id}-${motif}`}
              transform={`translate(${x} ${y}) rotate(${turn}) scale(${SIZE}) translate(-12 -12)`}
            />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
