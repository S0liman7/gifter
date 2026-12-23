import { describe, expect, it } from "vitest";
import { sanitizeName, toggleInterest } from "@/lib/answers";
import { answersFromSearchParams, answersToSearchParams, parseSavedShare, resultsPath, savedSharePath } from "@/lib/share";
import type { Answers } from "@/lib/types";

const full: Answers = {
  relationship: "sibling",
  name: "Maya",
  gender: "female",
  age: "26-40",
  interests: ["animals", "home"],
  subInterests: ["animals:cat", "home:plants"],
  occasion: "new-home",
  budget: "25-50",
};

describe("share links", () => {
  it("round-trips every answer except the name", () => {
    const params = answersToSearchParams(full);
    const { answers, hadInvalid } = answersFromSearchParams(params);
    expect(hadInvalid).toBe(false);
    expect(answers).toEqual({ ...full, name: undefined });
  });

  it("never writes the friend's name into the URL", () => {
    const path = resultsPath(full);
    expect(path).not.toMatch(/maya/i);
    expect(path).toBe("/results?for=sibling&g=female&age=26-40&i=animals%2Chome&f=animals%3Acat%2Chome%3Aplants&o=new-home&b=25-50");
  });

  it("ignores unknown values and reports them", () => {
    const { answers, hadInvalid } = answersFromSearchParams(
      new URLSearchParams("for=boss&g=female&age=200&i=animals,juggling&f=animals:dragon&o=new-home&b=1000"),
    );
    expect(hadInvalid).toBe(true);
    expect(answers).toEqual({
      relationship: undefined,
      gender: "female",
      age: undefined,
      interests: ["animals"],
      subInterests: [],
      occasion: "new-home",
      budget: undefined,
    });
  });

  it("drops follow-ups whose interest is missing and caps interests at three", () => {
    const { answers } = answersFromSearchParams({
      i: "gaming,music,art,cars",
      f: "gaming:pc,cars:models",
    });
    expect(answers.interests).toEqual(["gaming", "music", "art"]);
    expect(answers.subInterests).toEqual(["gaming:pc"]);
  });

  it("reads Next.js searchParams objects too", () => {
    const { answers } = answersFromSearchParams({ for: "friend", b: ["under25", "200plus"] });
    expect(answers.relationship).toBe("friend");
    expect(answers.budget).toBe("under25");
  });

  it("builds and parses saved-list links", () => {
    expect(savedSharePath(["a", "b"])).toBe("/saved?gifts=a%2Cb");
    expect(parseSavedShare("a,unknown,b,a", (id) => id !== "unknown")).toEqual(["a", "b"]);
  });
});

describe("answers helpers", () => {
  it("cleans up names", () => {
    expect(sanitizeName("  Maya   Rose ")).toBe("Maya Rose");
    expect(sanitizeName("   ")).toBeUndefined();
    expect(sanitizeName("A".repeat(40))).toHaveLength(24);
    expect(sanitizeName("Sam\u0007")).toBe("Sam");
  });

  it("toggles interests, keeps at most three and removes orphaned follow-ups", () => {
    let answers: Answers = { interests: [], subInterests: [] };
    answers = toggleInterest(answers, "gaming");
    answers = toggleInterest(answers, "music");
    answers = toggleInterest(answers, "art");
    answers = toggleInterest(answers, "cars");
    expect(answers.interests).toEqual(["gaming", "music", "art"]);
    answers = { ...answers, subInterests: ["gaming:pc", "music:vinyl"] };
    answers = toggleInterest(answers, "gaming");
    expect(answers.interests).toEqual(["music", "art"]);
    expect(answers.subInterests).toEqual(["music:vinyl"]);
  });
});
