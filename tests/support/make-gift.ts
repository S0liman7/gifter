import type { Answers, Gift } from "@/lib/types";

let counter = 0;

/** A neutral test gift: matches nothing in particular unless overridden. */
export function makeGift(overrides: Partial<Gift> = {}): Gift {
  counter += 1;
  return {
    id: `test-gift-${counter}`,
    name: `Test gift ${counter}`,
    description: "A gift used in tests.",
    interests: ["reading"],
    subInterests: [],
    ageMin: 18,
    ageMax: 99,
    genders: ["any"],
    occasions: [],
    relationships: [],
    budget: "25-50",
    amazonQuery: "test gift",
    kind: "book",
    ...overrides,
  };
}

export function makeAnswers(overrides: Partial<Answers> = {}): Answers {
  return {
    relationship: "friend",
    gender: "any",
    age: "26-40",
    interests: [],
    subInterests: [],
    budget: "25-50",
    ...overrides,
  };
}
