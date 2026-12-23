"use client";

import { useId } from "react";
import { format, subInterestText, t } from "@/content/strings";
import { NAME_MAX_LENGTH, sanitizeName, toggleInterest, toggleSubInterest } from "@/lib/answers";
import { MAX_INTERESTS, subInterestIds } from "@/lib/quiz";
import { cssWrap } from "@/lib/look";
import { PAPER, RIBBON } from "@/lib/theme";
import {
  AGE_BANDS,
  BUDGETS,
  GENDERS,
  INTERESTS,
  OCCASIONS,
  RELATIONSHIPS,
  type Answers,
  type Interest,
} from "@/lib/types";
import { MotifIcon } from "../art/motifs";
import { Bow } from "../box/Bow";
import { OptionCard } from "./OptionCard";

/**
 * The body of each quiz question. The quiz pages and the "edit answer" dialogs on the
 * results page both use these, so an answer looks and behaves the same everywhere.
 */
export type StepProps = {
  answers: Answers;
  onChange: (next: Answers) => void;
  /** Called after a single-choice answer is picked. */
  onPicked?: () => void;
  compact?: boolean;
};

export function RelationshipStep({ answers, onChange, onPicked, compact, onSubmitName }: StepProps & { onSubmitName?: () => void }) {
  const inputId = useId();
  const hintId = useId();
  return (
    <div className="space-y-5">
      <div className="max-w-sm">
        <label htmlFor={inputId} className="block text-lg font-semibold">
          {t.quiz.nameLabel} <span className="font-normal text-ink-soft">({t.quiz.optional})</span>
        </label>
        <input
          id={inputId}
          type="text"
          autoComplete="off"
          enterKeyHint="next"
          maxLength={NAME_MAX_LENGTH}
          placeholder={t.quiz.namePlaceholder}
          aria-describedby={hintId}
          value={answers.name ?? ""}
          onChange={(event) => onChange({ ...answers, name: event.target.value.slice(0, NAME_MAX_LENGTH) || undefined })}
          onBlur={(event) => onChange({ ...answers, name: sanitizeName(event.target.value) })}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onSubmitName?.();
            }
          }}
          className="mt-2 block min-h-12 w-full border-b-2 border-line-strong bg-panel px-4 text-lg placeholder:text-ink-soft focus-visible:border-primary"
        />
        <p id={hintId} className="mt-1.5 text-sm text-ink-soft">
          {t.quiz.nameHint}
        </p>
      </div>
      <fieldset>
        <legend className="sr-only">{t.quiz.steps.relationship.title}</legend>
        <div className={`grid gap-3 ${compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3"}`}>
          {RELATIONSHIPS.map((relationship) => (
            <OptionCard
              key={relationship}
              label={t.options.relationships[relationship]}
              selected={answers.relationship === relationship}
              size={compact ? "md" : "lg"}
              onSelect={() => {
                onChange({ ...answers, relationship });
                onPicked?.();
              }}
            />
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function GenderStep({ answers, onChange, onPicked, compact }: StepProps) {
  return (
    <fieldset>
      <legend className="sr-only">{t.quiz.steps.gender.title}</legend>
      <div className={`grid gap-3 ${compact ? "grid-cols-1" : "sm:grid-cols-3"}`}>
        {GENDERS.map((gender) => (
          <OptionCard
            key={gender}
            label={t.options.genders[gender]}
            description={t.options.genderNotes[gender]}
            selected={answers.gender === gender}
            size={compact ? "md" : "lg"}
            onSelect={() => {
              onChange({ ...answers, gender });
              onPicked?.();
            }}
          />
        ))}
      </div>
    </fieldset>
  );
}

export function AgeStep({ answers, onChange, onPicked, compact }: StepProps) {
  return (
    <fieldset>
      <legend className="sr-only">{t.quiz.steps.age.title}</legend>
      <div className={`grid grid-cols-2 gap-3 ${compact ? "" : "sm:grid-cols-4"}`}>
        {AGE_BANDS.map((age) => (
          <OptionCard
            key={age}
            label={t.options.ages[age]}
            description={t.options.ageNotes[age]}
            selected={answers.age === age}
            size={compact ? "md" : "lg"}
            onSelect={() => {
              onChange({ ...answers, age });
              onPicked?.();
            }}
          />
        ))}
      </div>
    </fieldset>
  );
}

export function InterestsStep({ answers, onChange, compact }: StepProps) {
  const full = answers.interests.length >= MAX_INTERESTS;
  const statusId = useId();
  return (
    <fieldset aria-describedby={statusId}>
      <legend className="sr-only">{t.quiz.steps.interests.title}</legend>
      <p id={statusId} aria-live="polite" className="mb-3 text-sm font-semibold text-ink-soft">
        {full ? t.quiz.interestsFull : format(t.quiz.interestsCount, { count: answers.interests.length, max: MAX_INTERESTS })}
      </p>
      <div className={`grid grid-cols-2 gap-3 ${compact ? "" : "sm:grid-cols-3 lg:grid-cols-4"}`}>
        {INTERESTS.map((interest) => {
          const selected = answers.interests.includes(interest);
          return (
            <OptionCard
              key={interest}
              label={t.options.interests[interest]}
              // A sample of the paper this interest wraps the box in.
              icon={
                <span
                  className="grid size-11 place-items-center rounded-sm border border-line"
                  style={{ background: cssWrap(PAPER[interest].paper), color: cssWrap(PAPER[interest].motif) }}
                >
                  <MotifIcon name={interest} className="size-7" />
                </span>
              }
              selected={selected}
              unavailable={full && !selected}
              size="md"
              onSelect={() => onChange(toggleInterest(answers, interest))}
            />
          );
        })}
      </div>
    </fieldset>
  );
}

export function FollowUpStep({ answers, onChange, compact }: StepProps) {
  if (answers.interests.length === 0) {
    return <p className="label-md bg-panel p-5 text-ink-soft">{t.quiz.followUpEmpty}</p>;
  }
  return (
    <div className="space-y-7">
      {answers.interests.map((interest) => (
        <FollowUpGroup key={interest} interest={interest} answers={answers} onChange={onChange} compact={compact} />
      ))}
    </div>
  );
}

function FollowUpGroup({ interest, answers, onChange, compact }: { interest: Interest } & StepProps) {
  return (
    <fieldset>
      <legend className="mb-3 flex items-center gap-2 text-xl font-semibold">
        <MotifIcon name={interest} className="size-6 text-primary" />
        {t.followUps[interest]}
      </legend>
      <div className={`grid grid-cols-2 gap-2.5 ${compact ? "" : "sm:grid-cols-3"}`}>
        {subInterestIds(interest).map((id) => (
          <OptionCard
            key={id}
            label={subInterestText(id).label}
            selected={answers.subInterests.includes(id)}
            size="sm"
            onSelect={() => onChange(toggleSubInterest(answers, id))}
          />
        ))}
      </div>
    </fieldset>
  );
}

export function OccasionStep({ answers, onChange, onPicked, compact }: StepProps) {
  return (
    <fieldset>
      <legend className="sr-only">{t.quiz.steps.occasion.title}</legend>
      <div className={`grid grid-cols-2 gap-3 ${compact ? "" : "sm:grid-cols-3"}`}>
        {OCCASIONS.map((occasion) => (
          <OptionCard
            key={occasion}
            label={t.options.occasions[occasion]}
            icon={
              <span className="grid size-12 place-items-center rounded-sm" style={{ background: cssWrap("tint") }}>
                <svg viewBox="-48 -42 96 96" className="size-10" aria-hidden="true" focusable="false">
                  <Bow bow={occasion} ribbon={RIBBON[occasion]} />
                </svg>
              </span>
            }
            selected={answers.occasion === occasion}
            size="md"
            onSelect={() => {
              onChange({ ...answers, occasion });
              onPicked?.();
            }}
          />
        ))}
      </div>
    </fieldset>
  );
}

export function BudgetStep({ answers, onChange, onPicked, compact }: StepProps) {
  return (
    <fieldset>
      <legend className="sr-only">{t.quiz.steps.budget.title}</legend>
      <div className={`grid gap-3 ${compact ? "grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
        {BUDGETS.map((budget) => (
          <OptionCard
            key={budget}
            label={t.options.budgets[budget]}
            description={t.options.budgetNotes[budget]}
            selected={answers.budget === budget}
            size={compact ? "md" : "lg"}
            onSelect={() => {
              onChange({ ...answers, budget });
              onPicked?.();
            }}
          />
        ))}
      </div>
    </fieldset>
  );
}
