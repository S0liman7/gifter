"use client";

import { subInterestText, t } from "@/content/strings";
import type { QuizStep } from "@/lib/quiz";
import type { Answers } from "@/lib/types";
import { Icon } from "../art/Icon";

type Chip = { field: QuizStep; value: string };

function chipsFor(answers: Answers): Chip[] {
  const notSet = t.results.chips.notSet;
  const relationship = answers.relationship ? t.options.relationshipNouns[answers.relationship] : t.results.chips.none;
  const chips: Chip[] = [
    { field: "relationship", value: answers.name ? `${answers.name} (${relationship})` : relationship },
    { field: "gender", value: answers.gender ? t.options.genders[answers.gender] : t.results.chips.none },
    { field: "age", value: answers.age ? t.options.ages[answers.age] : t.results.chips.none },
    { field: "interests", value: answers.interests.map((i) => t.options.interests[i]).join(", ") || notSet },
  ];
  if (answers.interests.length > 0) {
    chips.push({
      field: "followUp",
      value: answers.subInterests.map((s) => subInterestText(s).label).join(", ") || notSet,
    });
  }
  chips.push(
    { field: "occasion", value: answers.occasion ? t.options.occasions[answers.occasion] : notSet },
    { field: "budget", value: answers.budget ? t.options.budgets[answers.budget] : t.results.chips.none },
  );
  return chips;
}

/** Every answer as an editable chip. */
export function AnswerChips({ answers, onEdit }: { answers: Answers; onEdit: (field: QuizStep) => void }) {
  return (
    <div>
      <h2 className="font-sans text-base font-medium">{t.results.answersLabel}</h2>
      <ul className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        {chipsFor(answers).map((chip) => (
          <li key={chip.field} className="shrink-0 sm:max-w-full sm:shrink">
            <button
              type="button"
              onClick={() => onEdit(chip.field)}
              className="label-sm flex min-h-11 max-w-[17rem] items-center gap-1.5 border-2 border-foil/45 px-4 text-on-paper transition-colors duration-200 hover:border-foil sm:max-w-full"
            >
              <span className="opacity-85">{t.results.chips[chip.field]}:</span>
              <span className="truncate font-semibold">{chip.value}</span>
              <Icon name="pencil" className="size-4 shrink-0 text-foil" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
