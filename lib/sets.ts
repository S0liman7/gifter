import { rankGifts, type RankedGift } from "./matching";
import { BUDGETS, type Answers, type Budget, type Gift } from "./types";

/**
 * Gift sets: two or three small gifts that together stay inside the chosen budget.
 *
 * No prices are invented. Every gift belongs to a budget band, and a set only uses bands
 * whose upper limits add up to no more than the budget's upper limit ("band math").
 * The ideas come from the normal ranking (lib/matching.ts) run on the cheaper bands.
 */

export type BandRange = { min: number; max: number | null };

/** Dollar limits of each budget band, as shown in the quiz. */
export const BAND_RANGE: Record<Budget, BandRange> = {
  under25: { min: 0, max: 25 },
  "25-50": { min: 25, max: 50 },
  "50-100": { min: 50, max: 100 },
  "100-200": { min: 100, max: 200 },
  "200plus": { min: 200, max: null },
};

export type GiftSet = {
  items: RankedGift[];
  /** Lowest and highest total from the bands' limits. */
  min: number;
  max: number;
};

/** How many ranked ideas are tried when building a set. */
const POOL = 14;

/** Bands cheaper than the budget, which a set can be made from. */
export function setBands(budget: Budget): Budget[] {
  return BUDGETS.slice(0, BUDGETS.indexOf(budget));
}

function total(items: RankedGift[], key: "min" | "max"): number {
  return items.reduce((sum, item) => sum + (BAND_RANGE[item.gift.budget][key] ?? 0), 0);
}

/** True when the set's highest possible total fits the budget (for $200+, when it reaches $200). */
export function fitsBudget(items: RankedGift[], budget: Budget): boolean {
  const range = BAND_RANGE[budget];
  if (range.max === null) return total(items, "min") >= range.min && items.every((item) => BAND_RANGE[item.gift.budget].max !== null);
  return total(items, "max") <= range.max;
}

function combinations<T>(list: T[], size: number): T[][] {
  if (size === 0) return [[]];
  const result: T[][] = [];
  list.forEach((item, index) => {
    for (const rest of combinations(list.slice(index + 1), size - 1)) result.push([item, ...rest]);
  });
  return result;
}

/** Better ranked ideas, more of the budget used, and different interests score higher. */
function setScore(items: RankedGift[], ranks: Map<string, number>, budget: Budget): number {
  const rankPoints = items.reduce((sum, item) => sum + (POOL - (ranks.get(item.gift.id) ?? POOL)), 0);
  const range = BAND_RANGE[budget];
  const used = range.max === null ? 1 : total(items, "max") / range.max;
  const interests = new Set(items.flatMap((item) => item.score.matchedInterests));
  return rankPoints + used * 6 + interests.size * 1.5 + items.length * 2;
}

/**
 * The best gift set for these answers, or null when there is none (no budget, the smallest
 * band, or not enough different ideas in the cheaper bands).
 */
export function giftSetFor(gifts: Gift[], answers: Answers, exclude: ReadonlySet<string> = new Set()): GiftSet | null {
  const budget = answers.budget;
  if (!budget) return null;
  const bands = setBands(budget);
  if (bands.length === 0) return null;

  const ranked = rankGifts(gifts, answers, { budgets: bands }).items.filter((item) => !exclude.has(item.gift.id));
  const pool = ranked.slice(0, POOL);
  const ranks = new Map(pool.map((item, index) => [item.gift.id, index]));

  let best: RankedGift[] | null = null;
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const size of [3, 2]) {
    for (const items of combinations(pool, size)) {
      // Different kinds of object, so it feels like a set and not three of the same thing.
      if (new Set(items.map((item) => item.gift.kind)).size !== items.length) continue;
      if (!fitsBudget(items, budget)) continue;
      const score = setScore(items, ranks, budget);
      if (score > bestScore) {
        best = items;
        bestScore = score;
      }
    }
  }
  if (!best) return null;
  const items = [...best].sort((a, b) => (ranks.get(a.gift.id) ?? 0) - (ranks.get(b.gift.id) ?? 0));
  return { items, min: total(items, "min"), max: total(items, "max") };
}
