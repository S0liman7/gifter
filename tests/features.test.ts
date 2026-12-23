import { describe, expect, it } from "vitest";
import { t } from "@/content/strings";
import { allGifts } from "@/data/gifts";
import { applyFeedback, EMPTY_FEEDBACK, likeness, reorderAfterLove, replaceInPlace } from "@/lib/feedback";
import { cardMessage, fillMessage, messageCount, TONES } from "@/lib/greetings";
import { birthdayIcs, escapeText, foldLine, isValidBirthday, nextBirthday } from "@/lib/ics";
import { pageOfResults, rankGifts } from "@/lib/matching";
import { BAND_RANGE, fitsBudget, giftSetFor, setBands } from "@/lib/sets";
import { BUDGETS, OCCASIONS, type Answers } from "@/lib/types";
import { makeAnswers } from "./support/make-gift";

const byId = new Map(allGifts.map((gift) => [gift.id, gift]));

const answers: Answers = makeAnswers({
  relationship: "friend",
  gender: "any",
  age: "26-40",
  interests: ["animals", "music"],
  subInterests: ["animals:cat"],
  occasion: "birthday",
  budget: "50-100",
});

describe("feedback", () => {
  const ranked = rankGifts(allGifts, answers).items;

  it("leaves the ranking exactly as it is without feedback", () => {
    expect(applyFeedback(ranked, EMPTY_FEEDBACK, byId)).toBe(ranked);
  });

  it("removes rejected gifts and moves similar ones down", () => {
    const rejected = ranked[0]!.gift;
    const after = applyFeedback(ranked, { loved: [], rejected: [rejected.id] }, byId);
    expect(after.some((item) => item.gift.id === rejected.id)).toBe(false);
    expect(after).toHaveLength(ranked.length - 1);
    // The most similar remaining gift does not move up.
    const similar = [...ranked.slice(1)].sort((a, b) => likeness(b.gift, rejected) - likeness(a.gift, rejected))[0]!;
    const before = ranked.indexOf(similar) - 1;
    expect(after.indexOf(similar)).toBeGreaterThanOrEqual(before);
  });

  it("moves gifts like a loved one up", () => {
    const loved = ranked[ranked.length - 1]!.gift;
    const after = applyFeedback(ranked, { loved: [loved.id], rejected: [] }, byId);
    expect(after).toHaveLength(ranked.length);
    const similar = ranked.filter((item) => likeness(item.gift, loved) >= 3);
    for (const item of similar) expect(after.indexOf(item)).toBeLessThanOrEqual(ranked.indexOf(item));
  });

  it("replaces a rejected card in the same place", () => {
    const page = pageOfResults(ranked, 0, 9).items.map((item) => item.gift.id);
    const rejected = page[3]!;
    const after = applyFeedback(ranked, { loved: [], rejected: [rejected] }, byId);
    const slots = replaceInPlace(page, rejected, after);
    expect(slots).toHaveLength(page.length);
    expect(slots.indexOf(rejected)).toBe(-1);
    expect(slots.filter((id, index) => id !== page[index])).toHaveLength(1);
    expect(new Set(slots).size).toBe(slots.length);
  });

  it("drops the card when there is nothing left to show", () => {
    const short = ranked.slice(0, 3);
    const ids = short.map((item) => item.gift.id);
    const after = applyFeedback(short, { loved: [], rejected: [ids[1]!] }, byId);
    expect(replaceInPlace(ids, ids[1]!, after)).toEqual([ids[0], ids[2]]);
  });

  it("keeps the best card and loved cards in place when reordering", () => {
    const page = ranked.slice(0, 6).map((item) => item.gift.id);
    const loved = new Set([page[2]!]);
    const reversed = [...ranked].reverse();
    const slots = reorderAfterLove(page, reversed, loved);
    expect(slots[0]).toBe(page[0]);
    expect(slots[2]).toBe(page[2]);
    expect([...slots].sort()).toEqual([...page].sort());
  });
});

describe("gift sets", () => {
  it("uses only cheaper bands", () => {
    expect(setBands("under25")).toEqual([]);
    expect(setBands("50-100")).toEqual(["under25", "25-50"]);
    expect(setBands("200plus")).toEqual(BUDGETS.slice(0, 4));
  });

  it("has no set for the smallest budget or without a budget", () => {
    expect(giftSetFor(allGifts, { ...answers, budget: "under25" })).toBeNull();
    expect(giftSetFor(allGifts, { ...answers, budget: undefined })).toBeNull();
  });

  for (const budget of BUDGETS.slice(1)) {
    it(`stays inside the ${budget} budget by band math`, () => {
      const set = giftSetFor(allGifts, { ...answers, budget });
      expect(set).not.toBeNull();
      if (!set) return;
      expect(set.items.length).toBeGreaterThanOrEqual(2);
      expect(set.items.length).toBeLessThanOrEqual(3);
      expect(fitsBudget(set.items, budget)).toBe(true);
      const range = BAND_RANGE[budget];
      if (range.max !== null) expect(set.max).toBeLessThanOrEqual(range.max);
      else expect(set.min).toBeGreaterThanOrEqual(range.min);
      for (const item of set.items) expect(setBands(budget)).toContain(item.gift.budget);
      expect(new Set(set.items.map((item) => item.gift.kind)).size).toBe(set.items.length);
      expect(new Set(set.items.map((item) => item.gift.id)).size).toBe(set.items.length);
    });
  }

  it("can avoid gifts already used", () => {
    const first = giftSetFor(allGifts, answers)!;
    const exclude = new Set(first.items.map((item) => item.gift.id));
    const second = giftSetFor(allGifts, answers, exclude);
    if (second) for (const item of second.items) expect(exclude.has(item.gift.id)).toBe(false);
  });
});

describe("card messages", () => {
  it("has three messages for every occasion and tone", () => {
    for (const occasion of OCCASIONS) for (const tone of TONES) expect(messageCount(occasion, tone)).toBe(3);
  });

  it("puts the name in, or leaves it out cleanly", () => {
    expect(fillMessage("Happy birthday{, name}!", "Sara")).toBe("Happy birthday, Sara!");
    expect(fillMessage("Happy birthday{, name}!", undefined)).toBe("Happy birthday!");
    expect(fillMessage("Happy birthday{, name}!", "  ")).toBe("Happy birthday!");
    expect(fillMessage("Happy birthday{, name}!", "سارة")).toBe("Happy birthday, سارة!");
  });

  it("never leaves a placeholder or a double space", () => {
    for (const occasion of OCCASIONS) {
      for (const tone of TONES) {
        for (let variant = 0; variant < 3; variant++) {
          for (const name of ["Sara", undefined]) {
            const text = cardMessage({ occasion, tone, variant, name });
            expect(text).not.toMatch(/[{}]|\s{2}|\s[,.!]/);
          }
        }
      }
    }
  });

  it("wraps around variants and falls back to just-because", () => {
    expect(cardMessage({ occasion: "birthday", tone: "warm", variant: 3 })).toBe(
      cardMessage({ occasion: "birthday", tone: "warm", variant: 0 }),
    );
    expect(cardMessage({ tone: "short", variant: 1 })).toBe(fillMessage(t.message.templates["just-because"].short[1]!, undefined));
  });
});

describe("birthday reminder (.ics)", () => {
  const now = new Date(2026, 11, 23, 10, 0, 0);

  it("checks dates", () => {
    expect(isValidBirthday(2, 29)).toBe(true);
    expect(isValidBirthday(2, 30)).toBe(false);
    expect(isValidBirthday(4, 31)).toBe(false);
    expect(isValidBirthday(13, 1)).toBe(false);
  });

  it("finds the next birthday", () => {
    expect(nextBirthday(12, 24, now).toISOString().slice(0, 10)).toBe("2026-12-24");
    expect(nextBirthday(12, 23, now).toISOString().slice(0, 10)).toBe("2026-12-23");
    expect(nextBirthday(3, 5, now).toISOString().slice(0, 10)).toBe("2027-03-05");
    expect(nextBirthday(2, 29, now).toISOString().slice(0, 10)).toBe("2027-02-28");
  });

  it("writes a valid yearly all-day event with an alarm", () => {
    const ics = birthdayIcs({ title: "Sara's birthday", month: 3, day: 5, now, uid: "test" });
    const lines = ics.split("\r\n");
    expect(ics.endsWith("\r\n")).toBe(true);
    expect(ics.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(lines).toContain("DTSTART;VALUE=DATE:20270305");
    expect(lines).toContain("DTEND;VALUE=DATE:20270306");
    expect(lines).toContain("RRULE:FREQ=YEARLY");
    expect(lines).toContain("TRIGGER:-P7D");
    expect(lines).toContain("SUMMARY:Sara's birthday");
    expect(lines).toContain("UID:test@gifter");
    expect(lines.filter((line) => line.startsWith("BEGIN:")).length).toBe(lines.filter((line) => line.startsWith("END:")).length);
  });

  it("repeats 29 February on the last day of February", () => {
    const ics = birthdayIcs({ title: "Leap", month: 2, day: 29, now, uid: "x" });
    expect(ics).toContain("RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1");
  });

  it("escapes text and folds long lines by bytes", () => {
    expect(escapeText("a,b;c\\d\ne")).toBe("a\\,b\\;c\\\\d\\ne");
    const long = `SUMMARY:${"سارة ".repeat(40)}`;
    const folded = foldLine(long);
    for (const line of folded.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(folded.split("\r\n ").join("")).toBe(long);
  });

  it("refuses a date that does not exist", () => {
    expect(() => birthdayIcs({ title: "x", month: 2, day: 31, now })).toThrow();
  });
});
