import { siteConfig } from "@/config/site";
import { AGE_RANGES, neighbouringBudgets } from "./quiz";
import type { AgeBand, Answers, Budget, Gift, Interest, SubInterestId } from "./types";

/** Points out of 100. Age and budget are not scored: they are strict filters. */
export const WEIGHTS = {
  interest: 40,
  subInterest: 25,
  occasion: 15,
  relationship: 10,
  gender: 10,
} as const;

/** How strongly the list avoids repeating the same kind of item or the same interest. */
const KIND_PENALTY = 12;
const INTEREST_PENALTY = 8;

export type ScoreBreakdown = {
  interest: number;
  subInterest: number;
  occasion: number;
  relationship: number;
  gender: number;
  total: number;
  /** The recipient's interests this gift matches, in the order the user picked them. */
  matchedInterests: Interest[];
  /** The recipient's follow-up answers this gift matches, in the order the user picked them. */
  matchedSubInterests: SubInterestId[];
};

export type RankedGift = { gift: Gift; score: ScoreBreakdown };

export type RankOptions = {
  /** Budget bands to show. When set, it replaces the answered budget and turns off widening. */
  budgets?: Budget[];
  /** Only gifts for this interest. */
  interest?: Interest | null;
  /** Override the "fewer than N matches" threshold (default from config). */
  minimumMatches?: number;
};

export type RankResult = {
  /** Every eligible gift, best first, with variety mixed in. */
  items: RankedGift[];
  /** Budget bands the list was drawn from. */
  budgets: Budget[];
  /** Set when too few gifts matched and the budget was widened by one step. */
  widened: { from: Budget; added: Budget[]; matchesBefore: number } | null;
  /** Gifts that match at least one chosen interest (all gifts when no interest was chosen). */
  matchCount: number;
};

/**
 * Strict age filter. A gift is shown only when it is safe for the youngest age in the band
 * (gift.ageMin <= band minimum) and still meant for that band (gift.ageMax >= band minimum).
 */
export function isAgeSafe(gift: Pick<Gift, "ageMin" | "ageMax">, band: AgeBand): boolean {
  const range = AGE_RANGES[band];
  return gift.ageMin <= range.min && gift.ageMax >= range.min;
}

export function scoreGift(gift: Gift, answers: Answers): ScoreBreakdown {
  const matchedInterests = answers.interests.filter((i) => gift.interests.includes(i));
  const matchedSubInterests = answers.subInterests.filter((s) => gift.subInterests.includes(s));

  const interest = matchedInterests.length > 0 ? WEIGHTS.interest : 0;
  const subInterest = matchedSubInterests.length > 0 ? WEIGHTS.subInterest : 0;
  const occasion = answers.occasion && gift.occasions.includes(answers.occasion) ? WEIGHTS.occasion : 0;
  const relationship =
    answers.relationship && gift.relationships.includes(answers.relationship) ? WEIGHTS.relationship : 0;

  // "No preference" (or no answer) rewards gifts that suit anyone.
  const wanted = answers.gender && answers.gender !== "any" ? answers.gender : null;
  const genderFits = gift.genders.includes("any") || (wanted !== null && gift.genders.includes(wanted));
  const gender = genderFits ? WEIGHTS.gender : 0;

  return {
    interest,
    subInterest,
    occasion,
    relationship,
    gender,
    total: interest + subInterest + occasion + relationship + gender,
    matchedInterests,
    matchedSubInterests,
  };
}

function eligible(gifts: Gift[], answers: Answers, budgets: Budget[], interest: Interest | null | undefined): Gift[] {
  const age = answers.age;
  if (!age) return [];
  return gifts.filter(
    (gift) =>
      isAgeSafe(gift, age) && budgets.includes(gift.budget) && (!interest || gift.interests.includes(interest)),
  );
}

function countMatches(pool: Gift[], answers: Answers): number {
  if (answers.interests.length === 0) return pool.length;
  return pool.filter((gift) => answers.interests.some((i) => gift.interests.includes(i))).length;
}

/** Highest score first. Ties go to the answered budget, then to gifts matching more answers. */
function compare(answers: Answers, order: Map<string, number>) {
  return (a: RankedGift, b: RankedGift): number =>
    b.score.total - a.score.total ||
    Number(b.gift.budget === answers.budget) - Number(a.gift.budget === answers.budget) ||
    b.score.matchedSubInterests.length - a.score.matchedSubInterests.length ||
    b.score.matchedInterests.length - a.score.matchedInterests.length ||
    (order.get(a.gift.id) ?? 0) - (order.get(b.gift.id) ?? 0);
}

/**
 * Re-orders a ranked list so the top results are not all the same kind of item:
 * each pick costs later items of the same kind (and the same interest) a few points.
 * The first item is always the highest-scoring gift.
 */
export function diversify(sorted: RankedGift[]): RankedGift[] {
  const remaining = [...sorted];
  const result: RankedGift[] = [];
  const kindCount = new Map<string, number>();
  const interestCount = new Map<string, number>();

  while (remaining.length > 0) {
    let bestIndex = 0;
    let bestValue = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < remaining.length; i++) {
      const candidate = remaining[i]!;
      const primary = candidate.score.matchedInterests[0] ?? "none";
      const value =
        candidate.score.total -
        KIND_PENALTY * (kindCount.get(candidate.gift.kind) ?? 0) -
        INTEREST_PENALTY * (interestCount.get(primary) ?? 0);
      if (value > bestValue) {
        bestValue = value;
        bestIndex = i;
      }
    }
    const [picked] = remaining.splice(bestIndex, 1);
    if (!picked) break;
    result.push(picked);
    kindCount.set(picked.gift.kind, (kindCount.get(picked.gift.kind) ?? 0) + 1);
    const primary = picked.score.matchedInterests[0] ?? "none";
    interestCount.set(primary, (interestCount.get(primary) ?? 0) + 1);
  }
  return result;
}

/**
 * Filters, scores and orders gifts for a set of answers.
 * Age and budget are strict. When fewer than `minimumMatches` gifts match the chosen
 * interests, the budget widens by one step on each side and `widened` says so.
 */
export function rankGifts(gifts: Gift[], answers: Answers, options: RankOptions = {}): RankResult {
  const minimum = options.minimumMatches ?? siteConfig.results.minimumMatches;
  const answeredBudget = answers.budget;

  if (!answers.age || (!answeredBudget && !options.budgets)) {
    return { items: [], budgets: [], widened: null, matchCount: 0 };
  }

  let budgets: Budget[] = options.budgets ?? (answeredBudget ? [answeredBudget] : []);
  let pool = eligible(gifts, answers, budgets, options.interest);
  let matchCount = countMatches(pool, answers);
  let widened: RankResult["widened"] = null;

  if (!options.budgets && answeredBudget && matchCount < minimum) {
    const added = neighbouringBudgets(answeredBudget);
    budgets = [answeredBudget, ...added];
    pool = eligible(gifts, answers, budgets, options.interest);
    widened = { from: answeredBudget, added, matchesBefore: matchCount };
    matchCount = countMatches(pool, answers);
  }

  const order = new Map(gifts.map((gift, index) => [gift.id, index]));
  const scored = pool.map((gift) => ({ gift, score: scoreGift(gift, answers) }));
  scored.sort(compare(answers, order));

  return { items: diversify(scored), budgets, widened, matchCount };
}

/** One "page" of results for the "Show me different ideas" button. Wraps to the start. */
export function pageOfResults<T>(items: T[], page: number, size: number): { items: T[]; page: number; wrapped: boolean; pages: number } {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const safePage = ((page % pages) + pages) % pages;
  return {
    items: items.slice(safePage * size, safePage * size + size),
    page: safePage,
    wrapped: page >= pages,
    pages,
  };
}
