import { format, t } from "@/content/strings";
import { QUIZ_STEPS, type QuizStep } from "@/lib/quiz";

/** "Question 3 of 7" with a ribbon in seven pieces, pulled along piece by piece; skipped questions stay pale. */
export function Progress({ step, skipped }: { step: QuizStep; skipped: ReadonlySet<QuizStep> }) {
  const index = QUIZ_STEPS.indexOf(step);
  const total = QUIZ_STEPS.length;
  return (
    <div>
      <p className="font-semibold text-primary">{format(t.quiz.progress, { current: index + 1, total })}</p>
      <div className="mt-2 flex gap-1" aria-hidden="true">
        {QUIZ_STEPS.map((name, i) => (
          <span key={name} className="h-2.5 flex-1 bg-line">
            <span
              // The piece for this question ends in a ribbon's swallowtail cut.
              className={`block h-full origin-left transition-transform rtl:origin-right duration-500 ease-(--ease-pull) ${i <= index ? "" : "scale-x-0"} ${
                i < index && skipped.has(name) ? "bg-primary/35" : "bg-primary"
              } ${i === index ? "swallowtail" : ""}`}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
