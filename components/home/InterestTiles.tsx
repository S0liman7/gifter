import { format, t } from "@/content/strings";
import { INTERESTS, type Interest } from "@/lib/types";
import { Swatch } from "../art/Swatch";
import { StartQuizLink } from "../quiz/StartQuizLink";

/**
 * A swatch book: one sample of wrapping paper per interest with the real number of ideas for it.
 * Choosing one starts the quiz with that interest already picked (other answers in this tab are kept).
 */
export function InterestTiles({ counts }: { counts: Record<Interest, number> }) {
  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-4 lg:grid-cols-7 lg:gap-3">
      {INTERESTS.map((interest) => (
        <li key={interest}>
          <StartQuizLink
            interest={interest}
            className="group label-md relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden border border-line p-1.5 sm:p-2"
          >
            <Swatch interest={interest} id={`swatch-${interest}`} size={0.8} className="-z-10" />
            {/* The corner of the sheet folds over on hover, showing the white back of the paper. */}
            <span aria-hidden="true" className="peel" />
            <span className="label-sm block bg-surface px-1 py-2 text-center sm:px-3 transition-colors duration-200 group-hover:bg-primary group-hover:text-on-primary">
              <span className="block leading-tight font-semibold sm:text-lg">{t.options.interests[interest]}</span>
              <span className="block text-sm">{format(t.home.interestCount, { count: counts[interest] })}</span>
            </span>
          </StartQuizLink>
        </li>
      ))}
    </ul>
  );
}
