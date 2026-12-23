/**
 * Five friend profiles run end to end through matching and reasons, the same way the
 * results page does. These double as a regression check for the gift data.
 */
import { describe, expect, it } from "vitest";
import { allGifts } from "@/data/gifts";
import { rankGifts } from "@/lib/matching";
import { AGE_RANGES } from "@/lib/quiz";
import { reasonFor } from "@/lib/reasons";
import type { Answers } from "@/lib/types";

function top(answers: Answers, count = 12) {
  const result = rankGifts(allGifts, answers);
  return { ...result, top: result.items.slice(0, count) };
}

describe("profile 1: sister who loves cats and plants, just moved, $25–50", () => {
  const answers: Answers = {
    relationship: "sibling",
    name: "Maya",
    gender: "female",
    age: "26-40",
    interests: ["animals", "home"],
    subInterests: ["animals:cat", "home:plants"],
    occasion: "new-home",
    budget: "25-50",
  };

  it("puts the cat window perch first with the expected reason", () => {
    const { top: items, widened } = top(answers);
    expect(widened).toBeNull();
    const best = items[0]!;
    expect(best.gift.id).toBe("animals-cat-window-perch");
    expect(best.score.total).toBe(100);
    expect(reasonFor(best.gift, answers, best.score)).toBe("Because Maya loves cats and just moved home");
    expect(reasonFor(best.gift, { ...answers, name: undefined }, best.score)).toBe(
      "Because she loves cats and just moved home",
    );
  });

  it("mixes both interests into the top results and stays in budget", () => {
    const { top: items } = top(answers);
    expect(items).toHaveLength(12);
    expect(items.some(({ gift }) => gift.interests.includes("home") && !gift.interests.includes("animals"))).toBe(true);
    expect(items.every(({ gift }) => gift.budget === "25-50")).toBe(true);
  });
});

describe("profile 2: dad, 60+, grilling and fishing, birthday, $50–100", () => {
  const answers: Answers = {
    relationship: "parent",
    gender: "male",
    age: "60plus",
    interests: ["cooking", "outdoors"],
    subInterests: ["cooking:grilling", "outdoors:fishing"],
    occasion: "birthday",
    budget: "50-100",
  };

  it("leads with a grilling gift and includes a fishing gift", () => {
    const { top: items, widened } = top(answers);
    expect(widened).toBeNull();
    expect(items[0]!.gift.id).toBe("cooking-wireless-thermometer");
    expect(reasonFor(items[0]!.gift, answers, items[0]!.score)).toBe(
      "Because he loves to grill and has a birthday coming up",
    );
    expect(items.slice(0, 4).some(({ gift }) => gift.subInterests.includes("outdoors:fishing"))).toBe(true);
  });
});

describe("profile 3: colleague, no interests given, thank-you, under $25", () => {
  const answers: Answers = {
    relationship: "colleague",
    gender: "any",
    age: "26-40",
    interests: [],
    subInterests: [],
    occasion: "thank-you",
    budget: "under25",
  };

  it("returns colleague-friendly, under-$25 thank-you gifts", () => {
    const { top: items, widened } = top(answers);
    expect(widened).toBeNull();
    expect(items).toHaveLength(12);
    for (const { gift } of items) {
      expect(gift.budget).toBe("under25");
      expect(gift.relationships).toContain("colleague");
      expect(gift.occasions).toContain("thank-you");
    }
    expect(reasonFor(items[0]!.gift, answers, items[0]!.score)).toBe("Because they deserve a big thank-you");
  });
});

describe("profile 4: six-year-old friend into Nintendo and toy cars, birthday, $25–50", () => {
  const answers: Answers = {
    relationship: "friend",
    gender: "any",
    age: "4-7",
    interests: ["gaming", "cars"],
    subInterests: ["gaming:nintendo", "cars:models"],
    occasion: "birthday",
    budget: "25-50",
  };

  it("never shows a gift above the youngest age in the band", () => {
    const { items } = rankGifts(allGifts, answers);
    expect(items.length).toBeGreaterThan(0);
    for (const { gift } of items) expect(gift.ageMin).toBeLessThanOrEqual(AGE_RANGES["4-7"].min);
  });

  it("widens the budget because too few gifts match, and says so", () => {
    const { widened, top: items } = top(answers);
    expect(widened).toEqual({ from: "25-50", added: ["under25", "50-100"], matchesBefore: 0 });
    const ids = items.map(({ gift }) => gift.id);
    expect(ids).toEqual(expect.arrayContaining(["gaming-switch-case", "gaming-switch-pro-controller", "cars-wooden-garage"]));
    expect(ids).not.toContain("gaming-catan");
    expect(ids).not.toContain("cars-lego-speed-champions");
  });
});

describe("profile 5: partner, 18–25, vinyl and frequent flyer, graduation, $200+", () => {
  const answers: Answers = {
    relationship: "partner",
    gender: "any",
    age: "18-25",
    interests: ["music", "travel"],
    subInterests: ["music:vinyl", "travel:flyer"],
    occasion: "graduation",
    budget: "200plus",
  };

  it("picks the noise-cancelling headphones and widens down to $100–200", () => {
    const { top: items, widened } = top(answers);
    expect(widened?.added).toEqual(["100-200"]);
    expect(items[0]!.gift.id).toBe("music-noise-cancelling-headphones");
    expect(reasonFor(items[0]!.gift, answers, items[0]!.score)).toBe("Because they fly a lot and just graduated");
    expect(items.map(({ gift }) => gift.id)).toContain("music-turntable");
  });
});

describe("baby: friend's baby who loves animals, under $25", () => {
  it("only shows gifts that are safe from birth", () => {
    const answers: Answers = {
      relationship: "friend",
      gender: "any",
      age: "0-3",
      interests: ["animals"],
      subInterests: [],
      occasion: "birthday",
      budget: "under25",
    };
    const { items } = rankGifts(allGifts, answers);
    expect(items.length).toBeGreaterThanOrEqual(6);
    for (const { gift } of items) expect(gift.ageMin).toBe(0);
  });
});
