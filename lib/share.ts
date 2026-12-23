import { siteConfig } from "@/config/site";
import { isAgeBand, isBudget, isInterest, isSubInterestId, MAX_INTERESTS, pruneSubInterests } from "./quiz";
import {
  GENDERS,
  OCCASIONS,
  RELATIONSHIPS,
  type Answers,
  type Gender,
  type Interest,
  type Occasion,
  type Relationship,
  type SubInterestId,
} from "./types";

/**
 * Answers ⇄ URL. Short, readable keys; the friend's name is NEVER written to a URL.
 *   for=friend&g=female&age=26-40&i=animals,home&f=animals:cat&o=new-home&b=25-50
 */
export const PARAM = {
  relationship: "for",
  gender: "g",
  age: "age",
  interests: "i",
  subInterests: "f",
  occasion: "o",
  budget: "b",
} as const;

type ParamSource = URLSearchParams | Record<string, string | string[] | undefined>;

function read(source: ParamSource, key: string): string | undefined {
  if (source instanceof URLSearchParams) return source.get(key) ?? undefined;
  const value = source[key];
  return Array.isArray(value) ? value[0] : value;
}

function list(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export function answersToSearchParams(answers: Answers): URLSearchParams {
  const params = new URLSearchParams();
  if (answers.relationship) params.set(PARAM.relationship, answers.relationship);
  if (answers.gender) params.set(PARAM.gender, answers.gender);
  if (answers.age) params.set(PARAM.age, answers.age);
  if (answers.interests.length) params.set(PARAM.interests, answers.interests.join(","));
  if (answers.subInterests.length) params.set(PARAM.subInterests, answers.subInterests.join(","));
  if (answers.occasion) params.set(PARAM.occasion, answers.occasion);
  if (answers.budget) params.set(PARAM.budget, answers.budget);
  return params;
}

export type ParsedAnswers = {
  answers: Answers;
  /** True when the URL contained values we had to throw away. */
  hadInvalid: boolean;
};

export function answersFromSearchParams(source: ParamSource): ParsedAnswers {
  let hadInvalid = false;
  const pick = <T extends string>(key: string, allowed: readonly T[]): T | undefined => {
    const value = read(source, key);
    if (value === undefined || value === "") return undefined;
    if ((allowed as readonly string[]).includes(value)) return value as T;
    hadInvalid = true;
    return undefined;
  };

  const relationship = pick<Relationship>(PARAM.relationship, RELATIONSHIPS);
  const gender = pick<Gender>(PARAM.gender, GENDERS);
  const occasion = pick<Occasion>(PARAM.occasion, OCCASIONS);

  const ageRaw = read(source, PARAM.age);
  const age = isAgeBand(ageRaw) ? ageRaw : undefined;
  if (ageRaw && !age) hadInvalid = true;

  const budgetRaw = read(source, PARAM.budget);
  const budget = isBudget(budgetRaw) ? budgetRaw : undefined;
  if (budgetRaw && !budget) hadInvalid = true;

  const interests: Interest[] = [];
  for (const value of list(read(source, PARAM.interests))) {
    if (isInterest(value) && !interests.includes(value) && interests.length < MAX_INTERESTS) interests.push(value);
    else hadInvalid = true;
  }

  const subInterests: SubInterestId[] = [];
  for (const value of list(read(source, PARAM.subInterests))) {
    if (isSubInterestId(value) && !subInterests.includes(value)) subInterests.push(value);
    else hadInvalid = true;
  }

  const answers = pruneSubInterests({ relationship, gender, age, interests, subInterests, occasion, budget });
  return { answers, hadInvalid };
}

/** Path of the results page for a set of answers (no name). */
export function resultsPath(answers: Answers): string {
  const query = answersToSearchParams(answers).toString();
  return query ? `/results?${query}` : "/results";
}

export function absoluteUrl(path: string, base: string = siteConfig.url): string {
  return new URL(path, base).toString();
}

/** Saved-list sharing: /saved?gifts=id1,id2 */
export const SAVED_SHARE_PARAM = "gifts";
export const SAVED_SHARE_LIMIT = 30;

export function savedSharePath(ids: string[]): string {
  const params = new URLSearchParams({ [SAVED_SHARE_PARAM]: ids.slice(0, SAVED_SHARE_LIMIT).join(",") });
  return `/saved?${params.toString()}`;
}

export function parseSavedShare(value: string | null | undefined, isKnownId: (id: string) => boolean): string[] {
  const ids: string[] = [];
  for (const id of list(value ?? undefined)) {
    if (isKnownId(id) && !ids.includes(id) && ids.length < SAVED_SHARE_LIMIT) ids.push(id);
  }
  return ids;
}
