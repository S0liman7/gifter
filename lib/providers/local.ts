import { buildAmazonLink, type AmazonSettings } from "@/lib/amazon";
import type { Gift } from "@/lib/types";
import type { GiftProvider, ProductOffer } from "./types";

/**
 * The provider used today: no network, no API keys.
 * It links each gift to an Amazon search (or product page when the gift has an ASIN).
 */
export class LocalProvider implements GiftProvider {
  readonly name = "local" as const;

  constructor(private readonly settings?: AmazonSettings) {}

  async getProducts(gifts: Gift[]): Promise<ProductOffer[]> {
    return gifts.map((gift) => ({
      giftId: gift.id,
      url: buildAmazonLink(gift, this.settings),
      source: "local",
    }));
  }
}

/**
 * Tries the primary provider gift by gift and quietly falls back for any gift it can't
 * resolve (network error, throttling, no result), so a page never breaks because of the API.
 */
export class FallbackProvider implements GiftProvider {
  readonly name = "amazon+local" as const;

  constructor(
    private readonly primary: GiftProvider,
    private readonly fallback: GiftProvider,
    private readonly onError: (error: unknown, gift: Gift) => void = () => {},
  ) {}

  async getProducts(gifts: Gift[]): Promise<ProductOffer[]> {
    return Promise.all(
      gifts.map(async (gift) => {
        try {
          const [offer] = await this.primary.getProducts([gift]);
          if (offer) return offer;
        } catch (error) {
          this.onError(error, gift);
        }
        const [offer] = await this.fallback.getProducts([gift]);
        if (!offer) throw new Error(`Fallback provider returned nothing for ${gift.id}`);
        return offer;
      }),
    );
  }
}
