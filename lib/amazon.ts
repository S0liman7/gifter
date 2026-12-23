import { siteConfig } from "@/config/site";
import type { Gift } from "./types";

export type AmazonSettings = {
  /** Store host, e.g. "www.amazon.com" */
  store: string;
  /** Associates tracking tag, e.g. "yourtag-20". Empty string = no tag. */
  tag: string;
};

/** rel value for every outgoing Amazon link (affiliate links must be marked sponsored). */
export const AMAZON_LINK_REL = "sponsored noopener";

const ASIN_PATTERN = /^[A-Z0-9]{10}$/;

function cleanStore(store: string): string {
  return store
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

/**
 * Builds the Amazon link for a gift.
 *
 * - With an ASIN:    https://{store}/dp/{asin}?tag={tag}
 * - Without one:     https://{store}/s?k={encoded amazonQuery}&tag={tag}
 * - Empty tag:       the tag parameter is left out
 *
 * An ASIN that isn't 10 letters/digits is ignored and the search link is used instead,
 * so a typo never produces a broken product page.
 */
export function buildAmazonLink(
  gift: Pick<Gift, "amazonQuery" | "asin">,
  settings: AmazonSettings = siteConfig.amazon,
): string {
  const store = cleanStore(settings.store);
  const tag = settings.tag.trim();
  const asin = gift.asin?.trim().toUpperCase();

  if (asin && ASIN_PATTERN.test(asin)) {
    const base = `https://${store}/dp/${asin}`;
    return tag ? `${base}?tag=${encodeURIComponent(tag)}` : base;
  }

  const search = `https://${store}/s?k=${encodeURIComponent(gift.amazonQuery.trim())}`;
  return tag ? `${search}&tag=${encodeURIComponent(tag)}` : search;
}
