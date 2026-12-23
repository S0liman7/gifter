import { describe, expect, it } from "vitest";
import { allGifts } from "@/data/gifts";
import { ageLabel, fitLabels } from "@/lib/fit";
import { scoreGift } from "@/lib/matching";
import { makeAnswers, makeGift } from "./support/make-gift";

describe("why-it-fits labels", () => {
  const gift = makeGift({
    interests: ["animals", "home"],
    subInterests: ["animals:cat"],
    occasions: ["new-home"],
  });

  it("lists matched follow-ups, then interests without one, then the occasion", () => {
    const answers = makeAnswers({
      interests: ["animals", "home"],
      subInterests: ["animals:cat", "home:plants"],
      occasion: "new-home",
    });
    expect(fitLabels(gift, scoreGift(gift, answers), answers.occasion)).toEqual(["Cat", "Home", "New home"]);
  });

  it("leaves out answers the gift doesn't match", () => {
    const answers = makeAnswers({ interests: ["music"], occasion: "graduation" });
    expect(fitLabels(gift, scoreGift(gift, answers), answers.occasion)).toEqual([]);
  });

  it("only names each interest once", () => {
    const answers = makeAnswers({ interests: ["animals"], subInterests: ["animals:cat"] });
    expect(fitLabels(gift, scoreGift(gift, answers), answers.occasion)).toEqual(["Cat"]);
  });
});

describe("age labels", () => {
  it("formats open, closed and all-ages ranges", () => {
    expect(ageLabel({ ageMin: 10, ageMax: 99 })).toBe("Ages 10+");
    expect(ageLabel({ ageMin: 4, ageMax: 7 })).toBe("Ages 4–7");
    expect(ageLabel({ ageMin: 0, ageMax: 99 })).toBe("All ages");
  });

  it("gives every gift in the data a label", () => {
    for (const item of allGifts) expect(ageLabel(item)).toMatch(/^(Ages \d+(\+|–\d+)|All ages)$/);
  });
});
