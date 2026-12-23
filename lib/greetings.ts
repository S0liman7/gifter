import { t as strings, type Strings } from "@/content/strings";
import type { Occasion } from "./types";

/**
 * Card messages from templates (content/strings.ts → message.templates): one set per
 * occasion and tone. "{, name}" becomes ", Sara" with a name and disappears without one,
 * so every template reads well either way.
 */

export const TONES = ["warm", "funny", "short"] as const;
export type Tone = (typeof TONES)[number];

/** Number of messages for an occasion and tone. */
export function messageCount(occasion: Occasion | undefined, tone: Tone, t: Strings = strings): number {
  return t.message.templates[occasion ?? "just-because"][tone].length;
}

/** Fills in a template. */
export function fillMessage(template: string, name: string | undefined): string {
  const clean = name?.trim();
  return template.replace(/\{,\s*name\}/g, clean ? `, ${clean}` : "").replace(/\{name\}/g, clean ?? "");
}

/** The message for an occasion, tone and variant (variants wrap around). */
export function cardMessage(
  options: { occasion?: Occasion; tone: Tone; variant: number; name?: string },
  t: Strings = strings,
): string {
  const list = t.message.templates[options.occasion ?? "just-because"][options.tone];
  const index = ((options.variant % list.length) + list.length) % list.length;
  return fillMessage(list[index]!, options.name);
}
