import { describe, expect, it } from "vitest";
import { allGifts } from "@/data/gifts";
import { diversify, isAgeSafe, pageOfResults, rankGifts, scoreGift, WEIGHTS } from "@/lib/matching";
import { AGE_RANGES } from "@/lib/quiz";
import { AGE_BANDS, BUDGETS } from "@/lib/types";
import { makeAnswers, makeGift } from "./support/make-gift";

describe("scoreGift", () => {
  const answers = makeAnswers({
    relationship: "sibling",
    gender: "female",
    interests: ["animals"],
    subInterests: ["animals:cat"],
    occasion: "new-home",
  });

  it("weights add up to 100", () => {
    expect(Object.values(WEIGHTS).reduce((a, b) => a + b, 0)).toBe(100);
  });

  it("gives 100 to a gift that matches everything", () => {
    const gift = makeGift({
      interests: ["animals"],
      subInterests: ["animals:cat"],
      occasions: ["new-home"],
      relationships: ["sibling"],
      genders: ["any"],
    });
    expect(scoreGift(gift, answers)).toMatchObject({
      interest: 40,
      subInterest: 25,
      occasion: 15,
      relationship: 10,
      gender: 10,
      total: 100,
    });
  });

  it("scores each part on its own", () => {
    const interestOnly = makeGift({ interests: ["animals"], genders: ["male"] });
    expect(scoreGift(interestOnly, answers).total).toBe(40);

    const subOnly = makeGift({ interests: ["home"], subInterests: ["animals:cat"], genders: ["male"] });
    expect(scoreGift(subOnly, answers).total).toBe(25);

    const occasionOnly = makeGift({ interests: ["home"], occasions: ["new-home"], genders: ["male"] });
    expect(scoreGift(occasionOnly, answers).total).toBe(15);

    const relationshipOnly = makeGift({ interests: ["home"], relationships: ["sibling"], genders: ["male"] });
    expect(scoreGift(relationshipOnly, answers).total).toBe(10);

    const genderOnly = makeGift({ interests: ["home"], genders: ["any"] });
    expect(scoreGift(genderOnly, answers).total).toBe(10);
  });

  it("gives gender points to gifts for anyone and to gifts for the chosen gender", () => {
    expect(scoreGift(makeGift({ genders: ["female"] }), answers).gender).toBe(10);
    expect(scoreGift(makeGift({ genders: ["any"] }), answers).gender).toBe(10);
    expect(scoreGift(makeGift({ genders: ["male"] }), answers).gender).toBe(0);
  });

  it("with no gender preference, only gifts for anyone get the gender points", () => {
    const noPreference = makeAnswers({ gender: "any" });
    expect(scoreGift(makeGift({ genders: ["any"] }), noPreference).gender).toBe(10);
    expect(scoreGift(makeGift({ genders: ["male"] }), noPreference).gender).toBe(0);
  });

  it("gives no occasion points when the occasion was skipped", () => {
    const skipped = makeAnswers({ occasion: undefined });
    expect(scoreGift(makeGift({ occasions: ["birthday"] }), skipped).occasion).toBe(0);
  });

  it("lists matched interests in the order the user picked them", () => {
    const multi = makeAnswers({ interests: ["home", "animals"], subInterests: ["home:plants", "animals:cat"] });
    const gift = makeGift({ interests: ["animals", "home"], subInterests: ["animals:cat", "home:plants"] });
    const score = scoreGift(gift, multi);
    expect(score.matchedInterests).toEqual(["home", "animals"]);
    expect(score.matchedSubInterests).toEqual(["home:plants", "animals:cat"]);
  });
});

describe("isAgeSafe", () => {
  it("never allows a gift whose minimum age is above the youngest age in the band", () => {
    expect(isAgeSafe({ ageMin: 4, ageMax: 99 }, "0-3")).toBe(false);
    expect(isAgeSafe({ ageMin: 5, ageMax: 10 }, "4-7")).toBe(false);
    expect(isAgeSafe({ ageMin: 0, ageMax: 3 }, "0-3")).toBe(true);
    expect(isAgeSafe({ ageMin: 4, ageMax: 12 }, "4-7")).toBe(true);
  });

  it("drops gifts the recipient has outgrown", () => {
    expect(isAgeSafe({ ageMin: 0, ageMax: 3 }, "4-7")).toBe(false);
    expect(isAgeSafe({ ageMin: 4, ageMax: 12 }, "13-17")).toBe(false);
    expect(isAgeSafe({ ageMin: 8, ageMax: 99 }, "60plus")).toBe(true);
  });
});

describe("rankGifts strict filters", () => {
  it("only returns gifts in the chosen budget (when enough match) and safe for the age", () => {
    for (const age of AGE_BANDS) {
      for (const budget of BUDGETS) {
        const answers = makeAnswers({ age, budget, interests: [] });
        const result = rankGifts(allGifts, answers);
        for (const { gift } of result.items) {
          expect(gift.ageMin, `${gift.id} for ${age}`).toBeLessThanOrEqual(AGE_RANGES[age].min);
          expect(result.budgets).toContain(gift.budget);
        }
        if (!result.widened) {
          expect(result.items.every(({ gift }) => gift.budget === budget)).toBe(true);
        }
      }
    }
  });

  it("returns nothing until age and budget are known", () => {
    expect(rankGifts(allGifts, makeAnswers({ age: undefined })).items).toEqual([]);
    expect(rankGifts(allGifts, makeAnswers({ budget: undefined })).items).toEqual([]);
  });

  it("applies the budget filter override without widening", () => {
    const answers = makeAnswers({ budget: "200plus", interests: ["beauty"] });
    const result = rankGifts(allGifts, answers, { budgets: ["under25"] });
    expect(result.widened).toBeNull();
    expect(result.items.every(({ gift }) => gift.budget === "under25")).toBe(true);
  });

  it("applies the interest filter", () => {
    const answers = makeAnswers({ interests: ["music", "cars"] });
    const result = rankGifts(allGifts, answers, { interest: "cars" });
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.every(({ gift }) => gift.interests.includes("cars"))).toBe(true);
  });
});

describe("rankGifts widening", () => {
  const gifts = [
    makeGift({ id: "a", interests: ["cars"], budget: "50-100" }),
    makeGift({ id: "b", interests: ["cars"], budget: "50-100" }),
    makeGift({ id: "c", interests: ["cars"], budget: "25-50" }),
    makeGift({ id: "d", interests: ["cars"], budget: "100-200" }),
    makeGift({ id: "e", interests: ["cars"], budget: "100-200" }),
    makeGift({ id: "f", interests: ["cars"], budget: "200plus" }),
    makeGift({ id: "g", interests: ["cars"], budget: "under25" }),
  ];

  it("widens by one step on each side when fewer than 6 gifts match", () => {
    const result = rankGifts(gifts, makeAnswers({ interests: ["cars"], budget: "50-100" }));
    expect(result.widened).toEqual({ from: "50-100", added: ["25-50", "100-200"], matchesBefore: 2 });
    expect(result.budgets).toEqual(["50-100", "25-50", "100-200"]);
    expect(result.items.map(({ gift }) => gift.id).sort()).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("keeps gifts in the answered budget ahead of the added ones when scores tie", () => {
    const result = rankGifts(gifts, makeAnswers({ interests: ["cars"], budget: "50-100" }));
    expect(result.items.slice(0, 2).map(({ gift }) => gift.budget)).toEqual(["50-100", "50-100"]);
  });

  it("only widens upward from the cheapest band and downward from the dearest", () => {
    expect(rankGifts(gifts, makeAnswers({ interests: ["cars"], budget: "under25" })).widened?.added).toEqual(["25-50"]);
    expect(rankGifts(gifts, makeAnswers({ interests: ["cars"], budget: "200plus" })).widened?.added).toEqual(["100-200"]);
  });

  it("does not widen when 6 or more gifts match", () => {
    const many = Array.from({ length: 6 }, (_, i) => makeGift({ id: `m${i}`, interests: ["cars"], budget: "50-100" }));
    expect(rankGifts(many, makeAnswers({ interests: ["cars"], budget: "50-100" })).widened).toBeNull();
  });
});

describe("variety", () => {
  it("keeps the highest score first", () => {
    const answers = makeAnswers({ interests: ["gaming"], subInterests: ["gaming:pc"], occasion: "birthday" });
    const result = rankGifts(allGifts, answers);
    const best = Math.max(...result.items.map(({ score }) => score.total));
    expect(result.items[0]!.score.total).toBe(best);
  });

  it("stops one kind of item from filling the top results", () => {
    const sameKind = Array.from({ length: 8 }, (_, i) =>
      makeGift({ id: `pet-${i}`, interests: ["animals"], kind: "pet", genders: ["any"] }),
    );
    const otherKinds = (["book", "plush", "decor", "mug"] as const).map((kind, i) =>
      makeGift({ id: `other-${i}`, interests: ["animals"], kind, genders: ["any"] }),
    );
    const answers = makeAnswers({ interests: ["animals"] });
    const sorted = [...sameKind, ...otherKinds].map((gift) => ({ gift, score: scoreGift(gift, answers) }));
    const top = diversify(sorted).slice(0, 6);
    const pets = top.filter(({ gift }) => gift.kind === "pet").length;
    expect(pets).toBeLessThanOrEqual(2);
  });

  it("no kind of item takes more than 4 of the 12 real results for a broad profile", () => {
    const answers = makeAnswers({ interests: ["tech", "music"], age: "18-25", budget: "50-100" });
    const top = rankGifts(allGifts, answers).items.slice(0, 12);
    const counts = new Map<string, number>();
    for (const { gift } of top) counts.set(gift.kind, (counts.get(gift.kind) ?? 0) + 1);
    expect(Math.max(...counts.values())).toBeLessThanOrEqual(4);
  });

  it("is deterministic", () => {
    const answers = makeAnswers({ interests: ["home", "cooking"], occasion: "new-home" });
    const first = rankGifts(allGifts, answers).items.map(({ gift }) => gift.id);
    const second = rankGifts(allGifts, answers).items.map(({ gift }) => gift.id);
    expect(second).toEqual(first);
  });
});

describe("pageOfResults", () => {
  const items = Array.from({ length: 30 }, (_, i) => i);

  it("returns pages of the requested size", () => {
    expect(pageOfResults(items, 0, 12).items).toEqual(items.slice(0, 12));
    expect(pageOfResults(items, 2, 12).items).toEqual(items.slice(24, 30));
    expect(pageOfResults(items, 2, 12).pages).toBe(3);
  });

  it("wraps back to the first page", () => {
    const wrapped = pageOfResults(items, 3, 12);
    expect(wrapped.page).toBe(0);
    expect(wrapped.wrapped).toBe(true);
  });
});
