import { interestOf, MAX_INTERESTS } from "./quiz";
import type { Answers, Interest, SubInterestId } from "./types";

export const NAME_MAX_LENGTH = 24;

/** Trims, removes control characters and caps the length of a typed name. */
export function sanitizeName(name: string | undefined | null): string | undefined {
  if (!name) return undefined;
  const cleaned = name
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, NAME_MAX_LENGTH)
    .trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

/** Adds or removes an interest, keeping at most three and dropping orphaned follow-ups. */
export function toggleInterest(answers: Answers, interest: Interest): Answers {
  if (answers.interests.includes(interest)) {
    return {
      ...answers,
      interests: answers.interests.filter((i) => i !== interest),
      subInterests: answers.subInterests.filter((id) => interestOf(id) !== interest),
    };
  }
  if (answers.interests.length >= MAX_INTERESTS) return answers;
  return { ...answers, interests: [...answers.interests, interest] };
}

export function toggleSubInterest(answers: Answers, id: SubInterestId): Answers {
  const has = answers.subInterests.includes(id);
  return {
    ...answers,
    subInterests: has ? answers.subInterests.filter((s) => s !== id) : [...answers.subInterests, id],
  };
}

/** True when two answer sets would produce the same results (the name is ignored). */
export function sameAnswers(a: Answers, b: Answers): boolean {
  return (
    a.relationship === b.relationship &&
    a.gender === b.gender &&
    a.age === b.age &&
    a.occasion === b.occasion &&
    a.budget === b.budget &&
    a.interests.join() === b.interests.join() &&
    a.subInterests.join() === b.subInterests.join()
  );
}
