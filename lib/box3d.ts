import { LOOKS, type LookName } from "@/config/site";
import { boxColors, boxLook, tagText, type BowShape } from "./box";
import { currentLook, wrapColors } from "./look";
import { QUIZ_STEPS, type QuizStep } from "./quiz";
import { isLightWrap, sprigOn } from "./theme";
import type { AgeBand, Answers, Budget, Interest, SubInterestId } from "./types";

/**
 * Everything the 3D gift box shows, worked out from the quiz answers.
 * Pure and framework-free, so the page, the 3D scene and the tests all agree.
 *
 * What each answer changes:
 * - who / name   -> the tag and its text
 * - gender       -> only the tag text ("For Mom"); never a color
 * - age          -> box proportions and pattern size
 * - interests    -> the wrapping paper and one small object per interest circling the box
 * - follow-up    -> that object changes (dog -> bone, cat -> yarn ball)
 * - occasion     -> ribbon color and bow shape
 * - budget       -> more ribbon layers and a bigger bow
 */

/** Small 3D objects that circle the box, built from simple shapes in `components/scene/props.ts`. */
export const PROP_KINDS = [
  "controller",
  "monitor",
  "handheld",
  "phone",
  "dice",
  "paw",
  "bone",
  "yarn",
  "birdhouse",
  "fish",
  "ball",
  "basketball",
  "sneaker",
  "dumbbell",
  "yogamat",
  "trophy",
  "headphones",
  "record",
  "guitar",
  "keys",
  "mic",
  "speaker",
  "book",
  "crystal",
  "magnifier",
  "glasses",
  "bubble",
  "ereader",
  "pot",
  "cupcake",
  "flame",
  "mug",
  "teapot",
  "pepper",
  "bulb",
  "camera",
  "gear",
  "lamp",
  "hanger",
  "ring",
  "watch",
  "bag",
  "beanie",
  "jar",
  "lipstick",
  "comb",
  "perfume",
  "polish",
  "duck",
  "pencil",
  "brush",
  "palette",
  "scissors",
  "vase",
  "tablet",
  "plane",
  "backpack",
  "car",
  "pillow",
  "globe",
  "suitcase",
  "plant",
  "candle",
  "boxes",
  "cake",
  "tree",
  "mountain",
  "tent",
  "can",
  "buoy",
  "star",
  "sponge",
  "flag",
  "wrench",
  "key",
] as const;
export type PropKind = (typeof PROP_KINDS)[number];

/** The object an interest brings before any follow-up answer. */
export const INTEREST_PROP: Record<Interest, PropKind> = {
  gaming: "controller",
  animals: "paw",
  sports: "ball",
  music: "headphones",
  reading: "book",
  cooking: "pot",
  tech: "phone",
  fashion: "hanger",
  beauty: "lipstick",
  art: "palette",
  travel: "suitcase",
  home: "plant",
  outdoors: "tree",
  cars: "car",
};

/** The object a follow-up answer turns it into. Every follow-up in `lib/quiz.ts` has one (tested). */
export const SUB_INTEREST_PROP: Record<string, PropKind> = {
  "gaming:pc": "monitor",
  "gaming:playstation": "controller",
  "gaming:xbox": "controller",
  "gaming:nintendo": "handheld",
  "gaming:mobile": "phone",
  "gaming:tabletop": "dice",
  "animals:dog": "bone",
  "animals:cat": "yarn",
  "animals:bird": "birdhouse",
  "animals:fish": "fish",
  "animals:no-pet": "paw",
  "sports:soccer": "ball",
  "sports:basketball": "basketball",
  "sports:running": "sneaker",
  "sports:fitness": "dumbbell",
  "sports:yoga": "yogamat",
  "sports:fan": "trophy",
  "music:listener": "headphones",
  "music:vinyl": "record",
  "music:guitar": "guitar",
  "music:keys": "keys",
  "music:singer": "mic",
  "music:producer": "speaker",
  "reading:fiction": "book",
  "reading:fantasy": "crystal",
  "reading:mystery": "magnifier",
  "reading:nonfiction": "glasses",
  "reading:comics": "bubble",
  "reading:ebooks": "ereader",
  "cooking:baking": "cupcake",
  "cooking:grilling": "flame",
  "cooking:coffee": "mug",
  "cooking:tea": "teapot",
  "cooking:spicy": "pepper",
  "cooking:beginner": "pot",
  "tech:smarthome": "bulb",
  "tech:audio": "headphones",
  "tech:photo": "camera",
  "tech:phone": "phone",
  "tech:maker": "gear",
  "tech:desk": "lamp",
  "fashion:sneakers": "sneaker",
  "fashion:minimal": "hanger",
  "fashion:jewelry": "ring",
  "fashion:watches": "watch",
  "fashion:bags": "bag",
  "fashion:cozy": "beanie",
  "beauty:skincare": "jar",
  "beauty:makeup": "lipstick",
  "beauty:hair": "comb",
  "beauty:fragrance": "perfume",
  "beauty:nails": "polish",
  "beauty:bath": "duck",
  "art:drawing": "pencil",
  "art:painting": "brush",
  "art:crafts": "scissors",
  "art:yarn": "yarn",
  "art:clay": "vase",
  "art:digital": "tablet",
  "travel:flyer": "plane",
  "travel:backpacker": "backpack",
  "travel:roadtrip": "car",
  "travel:comfort": "pillow",
  "travel:planner": "globe",
  "home:plants": "plant",
  "home:decor": "vase",
  "home:nightsin": "candle",
  "home:organizing": "boxes",
  "home:hosting": "cake",
  "outdoors:hiking": "mountain",
  "outdoors:camping": "tent",
  "outdoors:gardening": "can",
  "outdoors:fishing": "fish",
  "outdoors:water": "buoy",
  "outdoors:stars": "star",
  "cars:detailing": "sponge",
  "cars:commuter": "car",
  "cars:motorsport": "flag",
  "cars:models": "car",
  "cars:mechanic": "wrench",
  "cars:newdriver": "key",
};

/** Box size in box units (the width is about 1) and the size of one pattern tile. */
export type BoxDims = {
  width: number;
  height: number;
  depth: number;
  /** Width of one repeat of the paper pattern. Bigger = bigger motifs (young children). */
  tile: number;
};

/** Age changes the box: chunky and big-patterned for small children, flatter and finer for adults. */
export const AGE_DIMS: Record<AgeBand | "none", BoxDims> = {
  none: { width: 1, height: 0.7, depth: 0.9, tile: 0.5 },
  "0-3": { width: 0.94, height: 0.88, depth: 0.94, tile: 0.86 },
  "4-7": { width: 0.98, height: 0.8, depth: 0.92, tile: 0.74 },
  "8-12": { width: 1.04, height: 0.72, depth: 0.88, tile: 0.62 },
  "13-17": { width: 0.86, height: 0.92, depth: 0.78, tile: 0.52 },
  "18-25": { width: 1.1, height: 0.58, depth: 0.86, tile: 0.44 },
  "26-40": { width: 1.16, height: 0.52, depth: 0.9, tile: 0.38 },
  "41-60": { width: 1.1, height: 0.6, depth: 0.94, tile: 0.36 },
  "60plus": { width: 1.02, height: 0.66, depth: 0.98, tile: 0.34 },
};

export type { BowShape };

/** Ribbon layers per budget: 1 band, a cross, a cross with pinstripes, a double cross, a double cross with pinstripes. */
export const BUDGET_LAYERS: Record<Budget | "none", number> = {
  none: 2,
  under25: 1,
  "25-50": 2,
  "50-100": 3,
  "100-200": 4,
  "200plus": 5,
};

export const BUDGET_BOW_SCALE: Record<Budget | "none", number> = {
  none: 0.92,
  under25: 0.74,
  "25-50": 0.86,
  "50-100": 1,
  "100-200": 1.14,
  "200plus": 1.28,
};

export type PaperSpec = {
  /** Changes whenever the paper must be redrawn (and wrapped on again). */
  key: string;
  color: string;
  motif: string;
  motifs: Array<Interest | "plain">;
};

export type RibbonSpec = {
  color: string;
  /** Second color for pinstripes, chosen to show on the ribbon. */
  accent: string;
  /** Color of the evergreen sprig under the bow, or null in looks without one. */
  sprig: string | null;
  layers: number;
  bow: BowShape;
  bowScale: number;
};

export type TagSpec = { text: string; color: string; textColor: string };

export type PropSpec = { interest: Interest; kind: PropKind };

export type BoxSpec = {
  /** The look all colors below come from. */
  look: LookName;
  dims: BoxDims;
  paper: PaperSpec;
  ribbon: RibbonSpec | null;
  tag: TagSpec | null;
  props: PropSpec[];
};

/** Answers limited to the steps up to and including `upTo`, so going Back undoes what came later. */
export function answersUpTo(answers: Answers, upTo: QuizStep | undefined): Answers {
  if (!upTo) return answers;
  const last = QUIZ_STEPS.indexOf(upTo);
  const keep = (step: QuizStep) => QUIZ_STEPS.indexOf(step) <= last;
  return {
    relationship: keep("relationship") ? answers.relationship : undefined,
    name: keep("relationship") ? answers.name : undefined,
    gender: keep("gender") ? answers.gender : undefined,
    age: keep("age") ? answers.age : undefined,
    interests: keep("interests") ? answers.interests : [],
    subInterests: keep("followUp") ? answers.subInterests : [],
    occasion: keep("occasion") ? answers.occasion : undefined,
    budget: keep("budget") ? answers.budget : undefined,
  };
}

function propFor(interest: Interest, subInterests: SubInterestId[]): PropKind {
  const sub = subInterests.find((id) => id.startsWith(`${interest}:`));
  return (sub && SUB_INTEREST_PROP[sub]) || INTEREST_PROP[interest];
}

type SpecOptions = {
  upTo?: QuizStep;
  /** Wear a ribbon and a simple bow while there are no answers (the home page). */
  dressed?: boolean;
  look?: LookName;
};

export function specFromAnswers(all: Answers, options: SpecOptions = {}): BoxSpec {
  const answers = answersUpTo(all, options.upTo);
  const interests = answers.interests.slice(0, 3);
  const motifs: Array<Interest | "plain"> = interests.length ? interests : ["plain"];
  const lookName = options.look ?? currentLook();
  const palette = wrapColors(lookName);
  const look = boxLook(answers, { dressed: options.dressed });
  const colors = boxColors(look);

  const budget = answers.budget ?? "none";
  const ribbon: RibbonSpec | null = colors.ribbon
    ? {
        color: palette[colors.ribbon],
        accent: palette[isLightWrap(colors.ribbon) ? "vivid" : "mid"],
        sprig: LOOKS[lookName].sprig ? palette[sprigOn(colors.paper, colors.ribbon)] : null,
        layers: BUDGET_LAYERS[budget],
        bow: colors.bow,
        bowScale: look.dressed ? 1.3 : BUDGET_BOW_SCALE[budget],
      }
    : null;

  const tag: TagSpec | null =
    answers.relationship || answers.name
      ? { text: tagText(answers), color: palette[colors.tag], textColor: palette.dark }
      : null;

  return {
    look: lookName,
    dims: AGE_DIMS[answers.age ?? "none"],
    paper: {
      key: `${motifs.join("-")}`,
      color: palette[colors.paper],
      motif: palette[colors.motif],
      motifs,
    },
    ribbon,
    tag,
    props: interests.map((interest) => ({ interest, kind: propFor(interest, answers.subInterests) })),
  };
}

/** The wrapping colors (paper, ribbon, tag), used for the confetti. Dark motif ink is left out. */
export function specColors(spec: BoxSpec): string[] {
  const colors = [spec.paper.color];
  if (spec.ribbon) colors.push(spec.ribbon.color, spec.ribbon.accent);
  if (spec.tag) colors.push(spec.tag.color);
  return [...new Set(colors)];
}
