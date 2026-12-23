import { describe, expect, it } from "vitest";
import { scoreGift } from "@/lib/matching";
import { conjugate, reasonFor, subjectFor } from "@/lib/reasons";
import { makeAnswers, makeGift } from "./support/make-gift";

describe("reason lines", () => {
  const catGift = makeGift({ interests: ["animals"], subInterests: ["animals:cat"], occasions: ["new-home"] });

  it("matches the spec example", () => {
    const answers = makeAnswers({ gender: "female", interests: ["animals"], subInterests: ["animals:cat"], occasion: "new-home" });
    expect(reasonFor(catGift, answers, scoreGift(catGift, answers))).toBe("Because she loves cats and just moved home");
  });

  it("uses plural verbs for 'they'", () => {
    const answers = makeAnswers({ gender: "any", interests: ["animals"], subInterests: ["animals:cat"], occasion: "new-home" });
    expect(reasonFor(catGift, answers, scoreGift(catGift, answers))).toBe("Because they love cats and just moved home");
    expect(conjugate("{is} a runner", true)).toBe("are a runner");
    expect(conjugate("{has} a dog", true)).toBe("have a dog");
    expect(conjugate("{flies} a lot", true)).toBe("fly a lot");
  });

  it("uses the name when one was given", () => {
    const answers = makeAnswers({ name: "Sam", gender: "male", interests: ["animals"] });
    expect(subjectFor(answers)).toEqual({ text: "Sam", plural: false });
    expect(reasonFor(catGift, answers, scoreGift(catGift, answers))).toBe("Because Sam loves animals");
  });

  it("falls back to the occasion, then the relationship", () => {
    const plain = makeGift({ interests: ["home"], occasions: ["wedding"] });
    const wedding = makeAnswers({ gender: "male", interests: ["cars"], occasion: "wedding" });
    expect(reasonFor(plain, wedding, scoreGift(plain, wedding))).toBe("Because he is getting married");

    const colleague = makeAnswers({ relationship: "colleague", interests: ["cars"], occasion: "just-because" });
    expect(reasonFor(plain, colleague, scoreGift(plain, colleague))).toBe("A safe, thoughtful pick for a colleague");
  });
});
