import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AGE_DIMS,
  answersUpTo,
  BUDGET_BOW_SCALE,
  BUDGET_LAYERS,
  INTEREST_PROP,
  PROP_KINDS,
  SUB_INTEREST_PROP,
  specColors,
  specFromAnswers,
} from "@/lib/box3d";
import { ALL_SUB_INTERESTS, QUIZ_STEPS } from "@/lib/quiz";
import { revealDuration, revealProgress, REVEAL_FULL_MS, REVEAL_SHORT_MS, REVEAL_STAGES, stageStartMs } from "@/lib/reveal";
import { pickAnchor, type AnchorRole, type SceneAnchor } from "@/lib/scene";
import { Spring, SPRINGS } from "@/lib/spring";
import { AGE_BANDS, BUDGETS, GENDERS, INTERESTS, OCCASIONS, type Answers } from "@/lib/types";

const full: Answers = {
  relationship: "friend",
  name: "Sara",
  gender: "female",
  age: "26-40",
  interests: ["animals", "music"],
  subInterests: ["animals:cat"],
  occasion: "birthday",
  budget: "50-100",
};

describe("3D box spec", () => {
  it("starts as a plain box with nothing on it", () => {
    const spec = specFromAnswers({ interests: [], subInterests: [] });
    expect(spec.tag).toBeNull();
    expect(spec.ribbon).toBeNull();
    expect(spec.props).toEqual([]);
    expect(spec.paper.motifs).toEqual(["plain"]);
    expect(spec.dims).toEqual(AGE_DIMS.none);
  });

  it("writes the name on the tag", () => {
    expect(specFromAnswers(full).tag?.text).toBe("For Sara");
    expect(specFromAnswers({ ...full, name: undefined, relationship: "colleague" }).tag?.text).toBe("For a colleague");
  });

  it("keeps Arabic names as typed, for the canvas to shape", () => {
    expect(specFromAnswers({ ...full, name: "سارة" }).tag?.text).toBe("For سارة");
  });

  it("never changes a color because of gender", () => {
    const colors = GENDERS.map((gender) => {
      const spec = specFromAnswers({ ...full, gender });
      return JSON.stringify([specColors(spec), spec.paper, spec.ribbon, spec.tag?.color, spec.dims, spec.props]);
    });
    expect(new Set(colors).size).toBe(1);
    const unanswered = specFromAnswers({ ...full, gender: undefined });
    expect(specColors(unanswered)).toEqual(specColors(specFromAnswers(full)));
  });

  it("changes proportions and pattern size with age", () => {
    const sizes = AGE_BANDS.map((age) => specFromAnswers({ ...full, age }).dims);
    expect(new Set(sizes.map((d) => JSON.stringify(d))).size).toBe(AGE_BANDS.length);
    // Small children get the biggest motifs, adults the finest.
    expect(AGE_DIMS["0-3"].tile).toBeGreaterThan(AGE_DIMS["26-40"].tile);
  });

  it("wraps new paper for the first interest and adds one object per interest", () => {
    const spec = specFromAnswers(full);
    expect(spec.paper.motifs).toEqual(["animals", "music"]);
    expect(spec.props.map((p) => p.interest)).toEqual(["animals", "music"]);
  });

  it("turns the object into the follow-up's object (dog -> bone, cat -> yarn ball)", () => {
    expect(specFromAnswers({ ...full, subInterests: [] }).props[0]?.kind).toBe("paw");
    expect(specFromAnswers({ ...full, subInterests: ["animals:dog"] }).props[0]?.kind).toBe("bone");
    expect(specFromAnswers({ ...full, subInterests: ["animals:cat"] }).props[0]?.kind).toBe("yarn");
  });

  it("has an object for every interest and every follow-up", () => {
    for (const interest of INTERESTS) expect(PROP_KINDS).toContain(INTEREST_PROP[interest]);
    for (const id of ALL_SUB_INTERESTS) expect(PROP_KINDS).toContain(SUB_INTEREST_PROP[id]);
    expect(Object.keys(SUB_INTEREST_PROP).sort()).toEqual([...ALL_SUB_INTERESTS].sort());
  });

  it("gives every occasion its own ribbon and bow", () => {
    const bows = OCCASIONS.map((occasion) => specFromAnswers({ ...full, occasion }).ribbon?.bow);
    expect(new Set(bows).size).toBe(OCCASIONS.length);
  });

  it("adds ribbon layers and a bigger bow as the budget grows", () => {
    for (let i = 1; i < BUDGETS.length; i++) {
      expect(BUDGET_LAYERS[BUDGETS[i]!]).toBeGreaterThan(BUDGET_LAYERS[BUDGETS[i - 1]!]);
      expect(BUDGET_BOW_SCALE[BUDGETS[i]!]).toBeGreaterThan(BUDGET_BOW_SCALE[BUDGETS[i - 1]!]);
    }
    expect(specFromAnswers({ ...full, budget: "200plus" }).ribbon?.layers).toBe(5);
  });

  it("keeps the ribbon visible on paper of the same color", () => {
    for (const interest of INTERESTS) {
      for (const occasion of OCCASIONS) {
        const spec = specFromAnswers({ ...full, interests: [interest], occasion });
        expect(spec.ribbon?.color).not.toBe(spec.paper.color);
      }
    }
  });

  it("undoes later answers when going back (answers up to the current step)", () => {
    expect(answersUpTo(full, "occasion").budget).toBeUndefined();
    expect(answersUpTo(full, "occasion").occasion).toBe("birthday");
    expect(answersUpTo(full, "age").interests).toEqual([]);
    expect(answersUpTo(full, "relationship")).toMatchObject({ relationship: "friend", name: "Sara", gender: undefined });
    // Step by step, each answer adds something and nothing from later steps appears early.
    const specs = QUIZ_STEPS.map((step) => specFromAnswers(full, { upTo: step }));
    expect(specs[0]!.tag?.text).toBe("For Sara");
    expect(specs[1]!.tag?.text).toBe("For Sara");
    expect(specs[2]!.dims).toEqual(AGE_DIMS["26-40"]);
    expect(specs[3]!.props.map((p) => p.kind)).toEqual(["paw", "headphones"]);
    expect(specs[4]!.props.map((p) => p.kind)).toEqual(["yarn", "headphones"]);
    expect(specs[4]!.ribbon).toBeNull();
    expect(specs[5]!.ribbon?.layers).toBe(BUDGET_LAYERS.none);
    expect(specs[6]!.ribbon?.layers).toBe(BUDGET_LAYERS["50-100"]);
  });
});

describe("where the box sits", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** A place on the page: `top` and `height` in pixels of an 800 px high window. */
  function place(id: number, role: AnchorRole, top: number, height = 400, shown = true): SceneAnchor {
    const el = {
      isConnected: true,
      getClientRects: () => (shown ? [{}] : []),
      getBoundingClientRect: () => ({ top, bottom: top + height, height }),
    };
    return { id, role, el: el as unknown as HTMLElement };
  }

  it("takes the most specific place that is shown", () => {
    const list = [place(1, "hero", 0), place(2, "quiz", 0, 400, false), place(3, "dock", 700, 90)];
    expect(pickAnchor(list, false)?.id).toBe(3);
    expect(pickAnchor([...list, place(4, "stage", 200)], true)?.id).toBe(4);
    expect(pickAnchor([], false)).toBeNull();
  });

  it("flies to the end of the home page once that is really in view, and back again", () => {
    vi.stubGlobal("window", { innerHeight: 800 });
    const at = (top: number, end: number) => [place(1, "hero", top), place(2, "hero", end)];
    const from = (list: SceneAnchor[], id: number) => pickAnchor(list, false, list[id - 1]!.el)?.id;
    expect(pickAnchor(at(80, 5000), false)?.id).toBe(1);
    // Only a sliver of the second place shows: stay.
    expect(from(at(-4000, 750), 1)).toBe(1);
    expect(from(at(-4300, 450), 1)).toBe(2);
    // Between the two, neither is in view: it stays where it was.
    expect(from(at(-2000, 2500), 2)).toBe(2);
    expect(from(at(80, 5000), 2)).toBe(1);
  });
});

describe("springs", () => {
  it("settle on the target with a small overshoot", () => {
    const spring = new Spring(0, SPRINGS.soft).set(1);
    let peak = 0;
    for (let i = 0; i < 240 && spring.step(1 / 60); i++) peak = Math.max(peak, spring.value);
    expect(spring.value).toBe(1);
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThan(1.12);
  });

  it("can be retargeted mid-way, keeping their speed", () => {
    const spring = new Spring(0, SPRINGS.soft).set(1);
    for (let i = 0; i < 10; i++) spring.step(1 / 60);
    const speed = spring.velocity;
    spring.set(-1);
    expect(spring.velocity).toBe(speed);
    for (let i = 0; i < 400 && spring.step(1 / 60); i++);
    expect(spring.value).toBe(-1);
  });
});

describe("results reveal", () => {
  it("lasts 2.5 seconds the first time and 0.6 seconds after that", () => {
    expect(revealDuration(false)).toBe(REVEAL_FULL_MS);
    expect(revealDuration(true)).toBe(REVEAL_SHORT_MS);
    expect(REVEAL_FULL_MS).toBeLessThanOrEqual(2500);
  });

  it("plays the stages in order and finishes on time", () => {
    for (const duration of [REVEAL_FULL_MS, REVEAL_SHORT_MS]) {
      const starts = REVEAL_STAGES.map((stage) => stageStartMs(stage, duration));
      expect([...starts].sort((a, b) => a - b)).toEqual(starts);
      expect(Object.values(revealProgress(duration, duration))).toEqual(REVEAL_STAGES.map(() => 1));
      expect(Object.values(revealProgress(-100, duration))).toEqual(REVEAL_STAGES.map(() => 0));
    }
  });

  it("jumps to the end when skipped", () => {
    expect(Object.values(revealProgress(10, REVEAL_FULL_MS, true))).toEqual(REVEAL_STAGES.map(() => 1));
  });
});
