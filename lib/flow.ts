import { missingRequired, OPTIONAL_STEPS, QUIZ_STEPS, type QuizStep } from "./quiz";
import type { Answers } from "./types";

export function parseStep(value: string | null | undefined): QuizStep {
  return (QUIZ_STEPS as readonly string[]).includes(value ?? "") ? (value as QuizStep) : "relationship";
}

/** The follow-up question only makes sense when at least one interest was picked. */
function isRelevant(step: QuizStep, answers: Answers): boolean {
  return step !== "followUp" || answers.interests.length > 0;
}

export function nextStep(step: QuizStep, answers: Answers): QuizStep | null {
  for (let i = QUIZ_STEPS.indexOf(step) + 1; i < QUIZ_STEPS.length; i++) {
    const candidate = QUIZ_STEPS[i]!;
    if (isRelevant(candidate, answers)) return candidate;
  }
  return null;
}

export function previousStep(step: QuizStep, answers: Answers): QuizStep | null {
  for (let i = QUIZ_STEPS.indexOf(step) - 1; i >= 0; i--) {
    const candidate = QUIZ_STEPS[i]!;
    if (isRelevant(candidate, answers)) return candidate;
  }
  return null;
}

export function isAnswered(step: QuizStep, answers: Answers): boolean {
  switch (step) {
    case "relationship":
      return Boolean(answers.relationship);
    case "gender":
      return Boolean(answers.gender);
    case "age":
      return Boolean(answers.age);
    case "interests":
      return answers.interests.length > 0;
    case "followUp":
      return answers.subInterests.length > 0;
    case "occasion":
      return Boolean(answers.occasion);
    case "budget":
      return Boolean(answers.budget);
  }
}

/** Steps before `step` that were left empty on purpose (optional ones). */
export function skippedSteps(step: QuizStep, answers: Answers): Set<QuizStep> {
  const skipped = new Set<QuizStep>();
  for (const candidate of QUIZ_STEPS.slice(0, QUIZ_STEPS.indexOf(step))) {
    if (OPTIONAL_STEPS.has(candidate) && !isAnswered(candidate, answers)) skipped.add(candidate);
  }
  return skipped;
}

/** Where "finish" should go: the first required question still empty, or null when done. */
export function firstMissingStep(answers: Answers): QuizStep | null {
  return missingRequired(answers)[0] ?? null;
}
