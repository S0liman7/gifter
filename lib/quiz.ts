import {
  AGE_BANDS,
  BUDGETS,
  INTERESTS,
  type AgeBand,
  type Answers,
  type Budget,
  type Interest,
  type SubInterestId,
} from "./types";

/** Inclusive age range for each band. "60plus" is open-ended. */
export const AGE_RANGES: Record<AgeBand, { min: number; max: number }> = {
  "0-3": { min: 0, max: 3 },
  "4-7": { min: 4, max: 7 },
  "8-12": { min: 8, max: 12 },
  "13-17": { min: 13, max: 17 },
  "18-25": { min: 18, max: 25 },
  "26-40": { min: 26, max: 40 },
  "41-60": { min: 41, max: 60 },
  "60plus": { min: 60, max: 120 },
};

export const MAX_INTERESTS = 3;

/**
 * Follow-up options for question 5, per interest.
 * Labels and reason phrases for each id live in `content/strings.ts`.
 */
export const SUB_INTERESTS = {
  gaming: ["pc", "playstation", "xbox", "nintendo", "mobile", "tabletop"],
  animals: ["dog", "cat", "bird", "fish", "no-pet"],
  sports: ["soccer", "basketball", "running", "fitness", "yoga", "fan"],
  music: ["listener", "vinyl", "guitar", "keys", "singer", "producer"],
  reading: ["fiction", "fantasy", "mystery", "nonfiction", "comics", "ebooks"],
  cooking: ["baking", "grilling", "coffee", "tea", "spicy", "beginner"],
  tech: ["smarthome", "audio", "photo", "phone", "maker", "desk"],
  fashion: ["sneakers", "minimal", "jewelry", "watches", "bags", "cozy"],
  beauty: ["skincare", "makeup", "hair", "fragrance", "nails", "bath"],
  art: ["drawing", "painting", "crafts", "yarn", "clay", "digital"],
  travel: ["flyer", "backpacker", "roadtrip", "comfort", "planner"],
  home: ["plants", "decor", "nightsin", "organizing", "hosting"],
  outdoors: ["hiking", "camping", "gardening", "fishing", "water", "stars"],
  cars: ["detailing", "commuter", "motorsport", "models", "mechanic", "newdriver"],
} as const satisfies Record<Interest, readonly string[]>;

export function subInterestIds(interest: Interest): SubInterestId[] {
  return SUB_INTERESTS[interest].map((sub) => `${interest}:${sub}` as SubInterestId);
}

export const ALL_SUB_INTERESTS: SubInterestId[] = INTERESTS.flatMap(subInterestIds);

const SUB_INTEREST_SET = new Set<string>(ALL_SUB_INTERESTS);

export function isSubInterestId(value: string): value is SubInterestId {
  return SUB_INTEREST_SET.has(value);
}

export function interestOf(id: SubInterestId): Interest {
  return id.slice(0, id.indexOf(":")) as Interest;
}

export function isAgeBand(value: unknown): value is AgeBand {
  return typeof value === "string" && (AGE_BANDS as readonly string[]).includes(value);
}

export function isBudget(value: unknown): value is Budget {
  return typeof value === "string" && (BUDGETS as readonly string[]).includes(value);
}

export function isInterest(value: unknown): value is Interest {
  return typeof value === "string" && (INTERESTS as readonly string[]).includes(value);
}

/** The bands next to a budget: one step cheaper and one step dearer, when they exist. */
export function neighbouringBudgets(budget: Budget): Budget[] {
  const index = BUDGETS.indexOf(budget);
  return [BUDGETS[index - 1], BUDGETS[index + 1]].filter((b): b is Budget => b !== undefined);
}

export const QUIZ_STEPS = [
  "relationship",
  "gender",
  "age",
  "interests",
  "followUp",
  "occasion",
  "budget",
] as const;
export type QuizStep = (typeof QUIZ_STEPS)[number];

/** Steps that show a Skip button. */
export const OPTIONAL_STEPS: ReadonlySet<QuizStep> = new Set<QuizStep>(["interests", "followUp", "occasion"]);

/** Steps the results page cannot work without. */
export function missingRequired(answers: Answers): QuizStep[] {
  const missing: QuizStep[] = [];
  if (!answers.relationship) missing.push("relationship");
  if (!answers.gender) missing.push("gender");
  if (!answers.age) missing.push("age");
  if (!answers.budget) missing.push("budget");
  return missing;
}

export function isComplete(answers: Answers): boolean {
  return missingRequired(answers).length === 0;
}

/** Keeps only follow-up answers that belong to a chosen interest. */
export function pruneSubInterests(answers: Answers): Answers {
  const chosen = new Set(answers.interests);
  return { ...answers, subInterests: answers.subInterests.filter((id) => chosen.has(interestOf(id))) };
}
