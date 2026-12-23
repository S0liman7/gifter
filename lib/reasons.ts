import { format, subInterestText, t, type Strings } from "@/content/strings";
import type { ScoreBreakdown } from "./matching";
import type { Answers, Gift } from "./types";

type Subject = { text: string; plural: boolean };

/** "Maya", "she", "he" or "they". The name wins when one was given. */
export function subjectFor(answers: Answers, strings: Strings = t): Subject {
  if (answers.name) return { text: answers.name, plural: false };
  if (answers.gender === "male") return { text: strings.reasons.subjects.male, plural: false };
  if (answers.gender === "female") return { text: strings.reasons.subjects.female, plural: false };
  return { text: strings.reasons.subjects.any, plural: true };
}

/** Turns verb tokens into words: "{loves} cats" → "loves cats" (she) / "love cats" (they). */
export function conjugate(template: string, plural: boolean, strings: Strings = t): string {
  return template.replace(/\{(\w+)\}/g, (_match, verb: string) => {
    if (!plural) return verb;
    return strings.grammar.pluralVerbs[verb] ?? verb.replace(/s$/, "");
  });
}

/**
 * The one-line reason on a card, e.g. "Because she loves cats and just moved home".
 * Uses the most specific match (follow-up answer, then interest) plus the occasion.
 */
export function reasonFor(gift: Gift, answers: Answers, score: ScoreBreakdown, strings: Strings = t): string {
  const subject = subjectFor(answers, strings);

  const sub = score.matchedSubInterests[0];
  const interest = score.matchedInterests[0];
  const subReason = sub ? subInterestText(sub, strings).reason : "";
  const likeTemplate = subReason || (interest ? strings.interestReasons[interest] : null);

  const occasionTemplate =
    answers.occasion && gift.occasions.includes(answers.occasion) ? strings.occasionReasons[answers.occasion] : null;

  const like = likeTemplate ? conjugate(likeTemplate, subject.plural, strings) : null;
  const occasion = occasionTemplate ? conjugate(occasionTemplate, subject.plural, strings) : null;

  const clause =
    like && occasion ? format(strings.reasons.and, { first: like, second: occasion }) : (like ?? occasion);

  if (clause) return format(strings.reasons.because, { subject: subject.text, clause });
  if (answers.relationship) return strings.reasons.fallback[answers.relationship];
  return strings.reasons.fallbackAny;
}
