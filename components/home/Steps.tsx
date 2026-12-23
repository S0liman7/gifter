import { t } from "@/content/strings";
import { cssWrap } from "@/lib/look";
import { Bow } from "../box/Bow";

/** One wave of a flat ribbon: the same curve twice, so the band gets thin where it turns away. */
const WAVE = "c36 -24 84 -24 120 0 s84 24 120 0";
const WAVE_BACK = "c-36 24 -84 24 -120 0 s-84 -24 -120 0";
const ACROSS = `M0 22${WAVE}${WAVE}${WAVE}v19${WAVE_BACK}${WAVE_BACK}${WAVE_BACK}z`;
const DOWN = "M5 0c-7 17 -7 33 0 50s7 33 0 50h17c7 -17 7 -33 0 -50s-7 -33 0 -50z";

/** Satin catches the light on top of each wave and falls into shade where it turns down. */
function Satin({ id, along }: { id: string; along: "x" | "y" }) {
  const end = along === "x" ? { x2: 240, y2: 0 } : { x2: 0, y2: 100 };
  return (
    <defs>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" {...end} spreadMethod="repeat">
        <stop offset="0" stopColor={cssWrap("mid")} />
        <stop offset="0.24" stopColor={`color-mix(in srgb, ${cssWrap("mid")} 58%, ${cssWrap("pale")})`} />
        <stop offset="0.52" stopColor={cssWrap("vivid")} />
        <stop offset="0.76" stopColor={cssWrap("mid")} />
        <stop offset="1" stopColor={cssWrap("mid")} />
      </linearGradient>
    </defs>
  );
}

function EndBow({ className }: { className: string }) {
  return (
    <svg viewBox="-50 -38 100 78" aria-hidden="true" focusable="false" className={`ribbon-bow absolute overflow-visible ${className}`}>
      <Bow bow="plain" ribbon="mid" />
    </svg>
  );
}

/**
 * How it works, as a sheet of paper folded in three (the dashed lines) with one ribbon running
 * behind the numbers: it is pulled along while the section scrolls into view and ends tied in a
 * bow (motion.css). It runs down on phones and across on wider screens.
 */
export function Steps() {
  const last = t.home.steps.length - 1;
  return (
    <div className="steps relative isolate mt-8">
      <svg
        viewBox="0 0 720 63"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
        className="ribbon-across absolute start-0 top-2 z-[1] hidden h-17 w-[calc(100%-3.4rem)] sm:block rtl:-scale-x-100"
      >
        <Satin id="satin-across" along="x" />
        <path d={ACROSS} fill="url(#satin-across)" />
      </svg>
      <EndBow className="end-0 top-0 z-[2] hidden w-28 sm:block" />
      <ol className="grid gap-y-8 sm:grid-cols-3">
        {t.home.steps.map((item, index) => (
          <li
            key={item.title}
            // The last step keeps room for the bow under its number: the section clips at its edge (below-fold).
            className="relative grid grid-cols-[4.5rem_minmax(0,1fr)] items-start border-dashed border-primary/45 last:min-h-[8.4rem] sm:block sm:border-s-2 sm:px-7 sm:first:border-s-0 sm:first:ps-0 sm:last:min-h-0 sm:last:pe-0"
          >
            <span
              aria-hidden="true"
              className="relative z-[2] block w-fit font-display text-[4.2rem] leading-[0.8] text-heading [paint-order:stroke] [-webkit-text-stroke:0.4rem_var(--gifter-background)] sm:text-[6.5rem]"
            >
              {index + 1}
            </span>
            {/* Phones: from this number down to the next one, or to the bow. */}
            <svg
              viewBox="0 0 27 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              focusable="false"
              className={`ribbon-down absolute start-2 top-6 z-[1] w-7 sm:hidden ${index === last ? "h-20" : "h-[calc(100%+2rem)]"}`}
            >
              <Satin id={`satin-down-${index}`} along="y" />
              <path d={DOWN} fill={`url(#satin-down-${index})`} />
            </svg>
            {index === last ? <EndBow className="-start-3 top-[4.6rem] z-[2] w-18 sm:hidden" /> : null}
            <span className="block sm:mt-6">
              <h3 className="text-xl">{item.title}</h3>
              <p className="mt-1 text-lg text-ink-soft">{item.body}</p>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
