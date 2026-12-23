"use client";

import { t } from "@/content/strings";
import { BUDGETS, type Budget, type Interest } from "@/lib/types";
import { Icon } from "../art/Icon";
import { MotifIcon } from "../art/motifs";

/** Phones: one swipeable row per group. Larger screens: wrapped. */
const ROW = "-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0";

type Props = {
  budgets: Budget[];
  answeredBudget?: Budget;
  onToggleBudget: (budget: Budget) => void;
  interests: Interest[];
  interest: Interest | null;
  onInterest: (interest: Interest | null) => void;
  changed: boolean;
  onReset: () => void;
};

function FilterChip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`label-sm flex min-h-11 shrink-0 items-center gap-1.5 border-2 px-4 font-medium whitespace-nowrap transition-colors duration-200 ${
        pressed ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink hover:border-primary"
      }`}
    >
      {pressed ? <Icon name="check" className="size-4" /> : null}
      {children}
    </button>
  );
}

/** Budget and interest filters; results update as soon as a chip is pressed. */
export function Filters({ budgets, answeredBudget, onToggleBudget, interests, interest, onInterest, changed, onReset }: Props) {
  return (
    <div role="group" aria-label={t.results.filtersLabel} className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-8">
      <div className={ROW}>
        <span className="me-1 shrink-0 text-ink-soft">{t.results.filterBudget}</span>
        {BUDGETS.map((budget) => (
          <FilterChip key={budget} pressed={budgets.includes(budget)} onClick={() => onToggleBudget(budget)}>
            {t.options.budgets[budget]}
            {budget === answeredBudget ? <span className="sr-only"> ({t.results.yourBudget})</span> : null}
          </FilterChip>
        ))}
      </div>
      {interests.length > 0 ? (
        <div className={ROW}>
          <span className="me-1 shrink-0 text-ink-soft">{t.results.filterInterest}</span>
          <FilterChip pressed={interest === null} onClick={() => onInterest(null)}>
            {t.results.filterAllInterests}
          </FilterChip>
          {interests.map((item) => (
            <FilterChip key={item} pressed={interest === item} onClick={() => onInterest(item)}>
              <MotifIcon name={item} className="size-4" />
              {t.options.interests[item]}
            </FilterChip>
          ))}
        </div>
      ) : null}
      {changed ? (
        <button type="button" onClick={onReset} className="min-h-11 self-start font-semibold text-primary underline-offset-4 hover:underline">
          {t.results.filterReset}
        </button>
      ) : null}
    </div>
  );
}
