import { siteConfig, type LookName, type WrapName } from "@/config/site";
import { format, t } from "@/content/strings";
import { PAPER, RIBBON, ribbonOn, TAG, tagOn } from "./theme";
import type { Answers, Budget, Interest, Occasion, Relationship } from "./types";

/** Everything the gift box drawing needs, derived from the answers. */
export type BoxLook = {
  interests: Interest[];
  occasion?: Occasion;
  budget?: Budget;
  relationship?: Relationship;
  tag: string;
  /** Wears a ribbon and a simple bow before there are any answers (the home page). */
  dressed?: boolean;
};

export type BowShape = Occasion | "plain";

/** The colors on the box, as names from config/site.ts. The flat and the 3D box both use this. */
export type BoxColors = { paper: WrapName; motif: WrapName; ribbon: WrapName | null; bow: BowShape; tag: WrapName };

export function boxColors(look: BoxLook): BoxColors {
  const { paper, motif } = PAPER[look.interests[0] ?? "plain"];
  const wearsRibbon = Boolean(look.occasion || look.budget || look.dressed);
  return {
    paper,
    motif,
    ribbon: wearsRibbon ? ribbonOn(look.occasion ? RIBBON[look.occasion] : "vivid", paper) : null,
    bow: look.occasion ?? "plain",
    tag: tagOn(TAG[look.relationship ?? "none"], paper),
  };
}

/** Longest text that fits on the gift tag; longer text is cut with "…". */
export const TAG_MAX_LENGTH = 16;

export function tagText(answers: Pick<Answers, "name" | "relationship" | "gender">): string {
  if (answers.name) return format(t.box.tagName, { name: answers.name });
  if (!answers.relationship) return t.box.tagDefault;
  const gendered = t.box.tagsGendered[answers.relationship];
  if (gendered && (answers.gender === "male" || answers.gender === "female")) return gendered[answers.gender];
  return t.box.tags[answers.relationship];
}

/** `dressed` gives a box without any answers a ribbon and a bow (the home page). */
export function boxLook(answers: Answers, options: { dressed?: boolean } = {}): BoxLook {
  const blank = !answers.relationship && !answers.occasion && !answers.budget && answers.interests.length === 0;
  return {
    interests: answers.interests,
    occasion: answers.occasion,
    budget: answers.budget,
    relationship: answers.relationship,
    tag: tagText(answers),
    dressed: Boolean(options.dressed && blank),
  };
}

/** "royal-blue ribbon and tassel": the ribbon on the box, in the words of the look on screen. */
export function ribbonName(look: BoxLook, lookName: LookName = siteConfig.look): string | null {
  const { ribbon, bow } = boxColors(look);
  if (!ribbon) return null;
  return format(t.box.ribbons[bow], { color: t.box.colorNames[lookName][ribbon] });
}

/** Text alternative for the box drawing. */
export function describeBox(look: BoxLook, lookName: LookName = siteConfig.look): string {
  const hasAnything = look.interests.length > 0 || look.occasion || look.relationship;
  const ribbonText = ribbonName(look, lookName);
  if (!hasAnything && look.tag === t.box.tagDefault) {
    return look.dressed && ribbonText ? format(t.box.describeDressed, { ribbon: ribbonText }) : t.box.describePlain;
  }
  const paper = look.interests.length
    ? look.interests.map((i) => t.box.papers[i]).join(" and ")
    : t.box.papers.plain;
  const ribbon = ribbonText ? format(t.box.describeRibbon, { ribbon: ribbonText }) : "";
  const tag = format(t.box.describeTag, { tag: look.tag });
  return format(t.box.describe, { paper, ribbon, tag });
}

/** Box size grows with the budget: the bigger the budget, the bigger the box. */
export const BOX_SCALE: Record<Budget | "none", number> = {
  none: 0.9,
  under25: 0.8,
  "25-50": 0.87,
  "50-100": 0.94,
  "100-200": 1,
  "200plus": 1.06,
};
