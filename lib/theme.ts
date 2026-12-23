import type { WrapName } from "@/config/site";
import { cssWrap } from "./look";
import type { Interest, Occasion, Relationship } from "./types";

/**
 * How the seven gift-box colors (config/site.ts) are combined. Every look uses the same recipe:
 * `pale` is white in the blue look, ivory in the gold one and the palest mint in the green one,
 * and so on, so every pairing below keeps its contrast in all of them.
 */

const LIGHT: ReadonlySet<WrapName> = new Set<WrapName>(["pale", "tint", "mid"]);

export function isLightWrap(name: WrapName): boolean {
  return LIGHT.has(name);
}

/** Wrapping paper per interest: paper color and the color of its little motifs. */
export const PAPER: Record<Interest | "plain", { paper: WrapName; motif: WrapName }> = {
  plain: { paper: "pale", motif: "vivid" },
  gaming: { paper: "deep", motif: "mid" },
  animals: { paper: "mid", motif: "dark" },
  sports: { paper: "pale", motif: "vivid" },
  music: { paper: "dark", motif: "mid" },
  reading: { paper: "vivid", motif: "pale" },
  cooking: { paper: "tint", motif: "deep" },
  tech: { paper: "dark", motif: "vivid" },
  fashion: { paper: "pale", motif: "deep" },
  beauty: { paper: "tint", motif: "vivid" },
  art: { paper: "mid", motif: "pale" },
  travel: { paper: "deep", motif: "pale" },
  home: { paper: "tint", motif: "dark" },
  outdoors: { paper: "vivid", motif: "tint" },
  cars: { paper: "dark", motif: "pale" },
};

/** Ribbon color per occasion. Each occasion also has its own bow shape. */
export const RIBBON: Record<Occasion, WrapName> = {
  birthday: "vivid",
  graduation: "dark",
  wedding: "pale",
  "new-home": "deep",
  "thank-you": "mid",
  "just-because": "metal",
};

/** Steps from light to dark; two colors one step apart are too close to tell apart on the box. */
const STEP: Record<WrapName, number> = { pale: 0, tint: 1, mid: 2, metal: 2.5, vivid: 3, deep: 4, dark: 5 };

/** The ribbon color, moved to one that stands out when it is too close to the paper under it. */
export function ribbonOn(ribbon: WrapName, paper: WrapName): WrapName {
  if (Math.abs(STEP[ribbon] - STEP[paper]) > 1) return ribbon;
  return isLightWrap(paper) ? "deep" : "pale";
}

/** The tag color, changed when it would disappear on paper of the same color. */
export function tagOn(tag: WrapName, paper: WrapName): WrapName {
  if (tag !== paper) return tag;
  return paper === "pale" ? "tint" : "pale";
}

/** Greens for the sprig under the bow, by paper: first choice, then the one for a ribbon of that color. */
const SPRIG: Record<WrapName, readonly [WrapName, WrapName]> = {
  pale: ["deep", "dark"],
  tint: ["deep", "dark"],
  mid: ["deep", "dark"],
  metal: ["deep", "dark"],
  vivid: ["dark", "deep"],
  deep: ["mid", "dark"],
  dark: ["mid", "vivid"],
};

/** The color of the evergreen sprig (looks with `sprig: true`): it shows on the paper and next to the ribbon. */
export function sprigOn(paper: WrapName, ribbon: WrapName): WrapName {
  const [first, second] = SPRIG[paper];
  return first === ribbon ? second : first;
}

/** Gift-tag color per relationship. Tag text is dark, so keep these light. */
export const TAG: Record<Relationship | "none", WrapName> = {
  none: "pale",
  friend: "mid",
  partner: "tint",
  parent: "tint",
  sibling: "mid",
  colleague: "pale",
};

/** The drawing on a gift card: a sheet of its interest's paper, a disc and a line drawing. */
export type IllustrationColors = { background: string; motif: string; disc: string; line: string };

export function illustrationColors(interest: Interest | undefined): IllustrationColors {
  const { paper, motif } = PAPER[interest ?? "plain"];
  return {
    background: cssWrap(paper),
    motif: cssWrap(motif),
    // White paper gets a tinted disc, so the disc always shows.
    disc: cssWrap(paper === "pale" ? "tint" : "pale"),
    line: cssWrap("dark"),
  };
}
