import type { Gift } from "@/lib/types";

/** What a provider returns for one gift: where to send people, plus live details when known. */
export type ProductOffer = {
  giftId: string;
  /** Link to open on Amazon (already carries the tracking tag). */
  url: string;
  source: "local" | "amazon";
  /** The following fields only come from the Amazon Creators API, never from guesses. */
  asin?: string;
  title?: string;
  image?: { url: string; width?: number; height?: number };
  price?: { amount: number; currency: string; display: string };
  /** When the price/details were fetched (ISO 8601). Shown next to any price. */
  checkedAt?: string;
};

export interface GiftProvider {
  readonly name: "local" | "amazon" | "amazon+local";
  /** Resolves each gift to an offer. Must return one offer per gift, in the same order. */
  getProducts(gifts: Gift[]): Promise<ProductOffer[]>;
}
