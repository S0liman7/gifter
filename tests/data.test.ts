import { describe, expect, it } from "vitest";
import { allGifts, getGiftById, giftsByFile } from "@/data/gifts";
import { t } from "@/content/strings";
import { isAgeSafe } from "@/lib/matching";
import { ALL_SUB_INTERESTS, interestOf } from "@/lib/quiz";
import { AGE_BANDS, BUDGETS, GENDERS, GIFT_KINDS, INTERESTS, OCCASIONS, RELATIONSHIPS } from "@/lib/types";

describe("gift data", () => {
  it("has at least 140 gifts with unique ids", () => {
    expect(allGifts.length).toBeGreaterThanOrEqual(140);
    const ids = allGifts.map((gift) => gift.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(getGiftById(id)?.id).toBe(id);
  });

  it("has 10+ gifts per interest file, each covering every budget band", () => {
    for (const interest of INTERESTS) {
      const gifts = giftsByFile[interest];
      expect(gifts.length, interest).toBeGreaterThanOrEqual(10);
      for (const gift of gifts) expect(gift.interests, gift.id).toContain(interest);
      for (const budget of BUDGETS) {
        expect(gifts.some((gift) => gift.budget === budget), `${interest} has no ${budget} gift`).toBe(true);
      }
    }
  });

  it("uses only known values", () => {
    const subs = new Set<string>(ALL_SUB_INTERESTS);
    const problems: string[] = [];
    for (const gift of allGifts) {
      expect(gift.interests.length, gift.id).toBeGreaterThan(0);
      for (const i of gift.interests) expect(INTERESTS, gift.id).toContain(i);
      for (const s of gift.subInterests) {
        if (!subs.has(s)) problems.push(`${gift.id}: unknown sub-interest ${s}`);
        else if (!gift.interests.includes(interestOf(s))) problems.push(`${gift.id}: ${s} needs interest ${interestOf(s)}`);
      }
      for (const g of gift.genders) expect(GENDERS).toContain(g);
      for (const o of gift.occasions) expect(OCCASIONS).toContain(o);
      for (const r of gift.relationships) expect(RELATIONSHIPS).toContain(r);
      expect(BUDGETS).toContain(gift.budget);
      expect(GIFT_KINDS).toContain(gift.kind);
      expect(gift.genders.length, gift.id).toBeGreaterThan(0);
      expect(gift.occasions.length, gift.id).toBeGreaterThan(0);
      expect(gift.relationships.length, gift.id).toBeGreaterThan(0);
    }
    expect(problems).toEqual([]);
  });

  it("has sensible text and age ranges", () => {
    for (const gift of allGifts) {
      expect(gift.name.length, gift.id).toBeGreaterThan(2);
      expect(gift.name.length, gift.id).toBeLessThanOrEqual(60);
      expect(gift.description.length, gift.id).toBeLessThanOrEqual(140);
      expect(gift.amazonQuery.trim().length, gift.id).toBeGreaterThan(2);
      expect(gift.amazonQuery.length, gift.id).toBeLessThanOrEqual(100);
      expect(gift.ageMin, gift.id).toBeGreaterThanOrEqual(0);
      expect(gift.ageMin, gift.id).toBeLessThanOrEqual(gift.ageMax);
      expect(gift.ageMax, gift.id).toBeLessThanOrEqual(99);
    }
  });

  it("only carries ASINs in the real 10-character format (none are invented)", () => {
    for (const gift of allGifts) {
      if (gift.asin !== undefined) expect(gift.asin, gift.id).toMatch(/^[A-Z0-9]{10}$/);
    }
  });

  it("uses 'any' for almost every gift (avoids stereotypes)", () => {
    const forAnyone = allGifts.filter((gift) => gift.genders.includes("any")).length;
    expect(forAnyone / allGifts.length).toBeGreaterThanOrEqual(0.95);
  });

  it("keeps unsafe items away from children", () => {
    const forKids = /\b(knife|knives|blade|razor|laser|lighter|alcohol|wine|beer|cocktail|whisk(e)?y|vape|cbd|tobacco|firework|airsoft|bb gun)\b/i;
    const forMinors = /\b(alcohol|wine|beer|cocktail|whisk(e)?y|vape|cbd|tobacco|lighter)\b/i;
    for (const gift of allGifts) {
      const text = `${gift.name} ${gift.description} ${gift.amazonQuery}`;
      if (gift.ageMin < 13) expect(forKids.test(text), `${gift.id} is not safe for under-13s`).toBe(false);
      if (gift.ageMin < 18) expect(forMinors.test(text), `${gift.id} is not for minors`).toBe(false);
    }
  });

  it("has ideas for every age band", () => {
    for (const band of AGE_BANDS) {
      const count = allGifts.filter((gift) => isAgeSafe(gift, band)).length;
      expect(count, band).toBeGreaterThanOrEqual(12);
    }
  });

  it("has a label and reason for every follow-up option", () => {
    for (const id of ALL_SUB_INTERESTS) {
      expect(t.subInterests[id]?.label, id).toBeTruthy();
      expect(t.subInterests[id]?.reason, id).toMatch(/\{\w+\}|^just /);
    }
  });
});
