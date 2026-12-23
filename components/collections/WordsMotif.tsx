import { Fragment } from "react";
import { Icon } from "../art/Icon";

/** "Setup → Play → Level up": the three words of a gift edit joined by arrows. */
export function WordsMotif({ words, className = "" }: { words: readonly string[]; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 font-semibold ${className}`}>
      {words.map((word, index) => (
        <Fragment key={word}>
          {index > 0 ? (
            <>
              <Icon name="arrowRight" className="size-[0.95em] shrink-0" />
              <span className="sr-only">, </span>
            </>
          ) : null}
          <span>{word}</span>
        </Fragment>
      ))}
    </p>
  );
}
