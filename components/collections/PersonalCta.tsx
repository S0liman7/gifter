import { format, t } from "@/content/strings";
import type { Interest } from "@/lib/types";
import { Icon } from "../art/Icon";
import { StartQuizLink } from "../quiz/StartQuizLink";
import { buttonClass, sectionTitle } from "../ui/styles";

/** "Shopping for someone in particular?": the quiz, starting with this interest picked. */
export function PersonalCta({ interest, id = "personal" }: { interest: Interest; id?: string }) {
  return (
    <div className="label-lg flex flex-col items-start gap-6 bg-panel px-7 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-12 sm:py-12">
      <div className="max-w-xl">
        <h2 id={id} className={sectionTitle}>
          {t.collections.personalTitle}
        </h2>
        <p className="mt-3 text-lg text-ink-soft">
          {format(t.collections.personalBody, { interest: t.options.interests[interest].toLowerCase() })}
        </p>
      </div>
      <StartQuizLink interest={interest} className={buttonClass("primary", "lg", "shrink-0")}>
        {t.collections.personalButton}
        <Icon name="arrowRight" />
      </StartQuizLink>
    </div>
  );
}
