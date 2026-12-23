"use client";

import { useEffect, useId, useRef } from "react";
import { format, t } from "@/content/strings";
import type { QuizStep } from "@/lib/quiz";
import type { Answers } from "@/lib/types";
import { Icon } from "../art/Icon";
import { AgeStep, BudgetStep, FollowUpStep, GenderStep, InterestsStep, OccasionStep, RelationshipStep } from "../quiz/steps";
import { buttonClass, iconButton } from "../ui/styles";

type Props = {
  field: QuizStep | null;
  answers: Answers;
  onChange: (next: Answers) => void;
  onClose: () => void;
};

const SINGLE_CHOICE: ReadonlySet<QuizStep> = new Set<QuizStep>(["gender", "age", "occasion", "budget"]);

/**
 * Edits one answer in place, so people never have to restart the quiz.
 * Uses the native <dialog>: focus is trapped, Escape closes, the page behind is inert.
 */
export function EditAnswerDialog({ field, answers, onChange, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (field && !dialog.open) dialog.showModal();
    if (!field && dialog.open) dialog.close();
  }, [field]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const closeSoon = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(onClose, 180);
  };

  const fieldName = field ? t.results.chips[field] : "";
  const stepProps = {
    answers,
    onChange,
    compact: true,
    onPicked: field && SINGLE_CHOICE.has(field) ? closeSoon : undefined,
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-none overflow-hidden label-sheet border border-b-0 border-line bg-surface p-0 text-ink sm:m-auto sm:max-w-xl sm:border-b"
    >
      {field ? (
        <div className="flex max-h-[88dvh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-line px-7 py-4">
            <h2 id={titleId} className="text-2xl">
              {format(t.results.editTitle, { field: fieldName })}
            </h2>
            <button type="button" onClick={onClose} className={iconButton} aria-label={t.common.close}>
              <Icon name="close" className="size-6" />
            </button>
          </div>
          <div className="overflow-y-auto px-7 py-6">
            {field === "relationship" ? <RelationshipStep {...stepProps} onSubmitName={onClose} /> : null}
            {field === "gender" ? <GenderStep {...stepProps} /> : null}
            {field === "age" ? <AgeStep {...stepProps} /> : null}
            {field === "interests" ? <InterestsStep {...stepProps} /> : null}
            {field === "followUp" ? <FollowUpStep {...stepProps} /> : null}
            {field === "occasion" ? <OccasionStep {...stepProps} /> : null}
            {field === "budget" ? <BudgetStep {...stepProps} /> : null}
          </div>
          <div className="flex items-center justify-end gap-3 border-t border-line px-7 py-4">
            {field === "occasion" && answers.occasion ? (
              <button
                type="button"
                className={buttonClass("ghost", "md")}
                onClick={() => {
                  onChange({ ...answers, occasion: undefined });
                  onClose();
                }}
              >
                {t.common.skip}
              </button>
            ) : null}
            <button type="button" onClick={onClose} className={buttonClass("primary", "md")}>
              {t.common.done}
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
