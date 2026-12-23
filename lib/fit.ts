import { format, subInterestText, t, type Strings } from "@/content/strings";
import type { ScoreBreakdown } from "./matching";
import type { Gift } from "./types";

/**
 * Short labels for the answers a gift matched, shown as "Why it fits" on the cards:
 * follow-up answers first ("Cat", "Grilling & BBQ"), then interests with no matched
 * follow-up ("Home"), then the occasion ("New home").
 */
export function fitLabels(gift: Gift, score: ScoreBreakdown, occasion: string | undefined, strings: Strings = t): string[] {
  const labels: string[] = [];
  const coveredInterests = new Set<string>();
  for (const sub of score.matchedSubInterests) {
    labels.push(subInterestText(sub, strings).label);
    coveredInterests.add(sub.slice(0, sub.indexOf(":")));
  }
  for (const interest of score.matchedInterests) {
    if (!coveredInterests.has(interest)) labels.push(strings.options.interests[interest]);
  }
  if (score.occasion > 0 && occasion && occasion in strings.options.occasions) {
    labels.push(strings.options.occasions[occasion as keyof Strings["options"]["occasions"]]);
  }
  return labels;
}

/** "Ages 10+", "Ages 4–7" or "All ages". Ages of 99 and above count as no upper limit. */
export function ageLabel(gift: Pick<Gift, "ageMin" | "ageMax">, strings: Strings = t): string {
  const open = gift.ageMax >= 99;
  if (gift.ageMin <= 0 && open) return strings.results.agesAll;
  if (open) return format(strings.results.agesFrom, { min: gift.ageMin });
  return format(strings.results.agesRange, { min: gift.ageMin, max: gift.ageMax });
}
