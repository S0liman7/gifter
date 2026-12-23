import "server-only";

import type { Gift } from "@/lib/types";
import { RateLimiter, TtlCache } from "./cache";
import type { GiftProvider, ProductOffer } from "./types";

/**
 * Amazon Creators API provider (the successor of the retired Product Advertising API 5.0).
 * Server-only. Off by default; see `getGiftProvider()` in ./index.ts.
 *
 * Based on https://affiliate-program.amazon.com/creatorsapi/docs/en-us/introduction:
 *  - OAuth 2.0 client-credentials token from Login with Amazon, region picked by credential version
 *  - POST https://creatorsapi.amazon/catalog/v1/searchItems | getItems
 *  - headers: Authorization: Bearer <token>, Content-Type: application/json, x-marketplace: <store>
 *  - lowerCamelCase request fields; offers come from `offersV2`
 *  - recommended caching: offers 1 hour, everything else 1 day; tokens last 3600 s
 */

export type CredentialVersion = "3.1" | "3.2" | "3.3";

export const TOKEN_URLS: Record<CredentialVersion, string> = {
  "3.1": "https://api.amazon.com/auth/o2/token", // North America
  "3.2": "https://api.amazon.co.uk/auth/o2/token", // Europe, India, Middle East
  "3.3": "https://api.amazon.co.jp/auth/o2/token", // Far East
};

export const API_BASE_URL = "https://creatorsapi.amazon/catalog/v1";
export const TOKEN_SCOPE = "creatorsapi::default";

/** Only what Gifter shows: title, one image and the buy-box price. */
export const RESOURCES = ["itemInfo.title", "images.primary.medium", "offersV2.listings.price"] as const;

/** Offers (prices) may be cached for 1 hour according to Amazon's best practices. */
const OFFER_TTL_MS = 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;
/** Refresh the token a minute before it expires. */
const TOKEN_SAFETY_MS = 60 * 1000;

export type AmazonProviderConfig = {
  credentialId: string;
  credentialSecret: string;
  version: CredentialVersion;
  /** e.g. "www.amazon.com" — sent as the x-marketplace header and the marketplace field */
  marketplace: string;
  /** Associates tag, e.g. "yourtag-20" */
  partnerTag: string;
  /** Calls per second allowed for the account (new accounts: 1) */
  tps: number;
  fetch?: typeof fetch;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
};

export class AmazonApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly type?: string,
    readonly reason?: string,
  ) {
    super(message);
    this.name = "AmazonApiError";
  }
}

type ApiItem = {
  asin?: string;
  detailPageURL?: string;
  itemInfo?: { title?: { displayValue?: string } | null } | null;
  images?: { primary?: { medium?: { url?: string; width?: number; height?: number } | null } | null } | null;
  offersV2?: {
    listings?: Array<{ price?: { money?: { amount?: number; currency?: string; displayAmount?: string } } }> | null;
  } | null;
};

type SearchItemsResponse = { searchResult?: { items?: ApiItem[] } };
type GetItemsResponse = { itemResults?: { items?: ApiItem[] } };
type ErrorBody = { type?: string; message?: string; reason?: string; error?: string; error_description?: string };

export class AmazonProvider implements GiftProvider {
  readonly name = "amazon" as const;

  private readonly fetchImpl: typeof fetch;
  private readonly now: () => number;
  private readonly cache: TtlCache<ProductOffer>;
  private readonly limiter: RateLimiter;
  private token: { value: string; expiresAt: number } | null = null;
  private tokenRequest: Promise<string> | null = null;

  constructor(private readonly config: AmazonProviderConfig) {
    this.fetchImpl = config.fetch ?? fetch;
    this.now = config.now ?? Date.now;
    this.cache = new TtlCache<ProductOffer>(OFFER_TTL_MS, 1000, this.now);
    this.limiter = new RateLimiter(config.tps, this.now, config.sleep);
  }

  async getProducts(gifts: Gift[]): Promise<ProductOffer[]> {
    return Promise.all(gifts.map((gift) => this.cache.getOrLoad(gift.id, () => this.load(gift))));
  }

  private async load(gift: Gift): Promise<ProductOffer> {
    const item = gift.asin ? await this.getItem(gift.asin) : await this.searchFirst(gift.amazonQuery);
    if (!item?.detailPageURL) throw new AmazonApiError(`No Amazon result for ${gift.id}`, 404);
    return toOffer(gift.id, item, new Date(this.now()).toISOString());
  }

  private async searchFirst(keywords: string): Promise<ApiItem | undefined> {
    const body = {
      keywords,
      itemCount: 1,
      partnerTag: this.config.partnerTag,
      marketplace: this.config.marketplace,
      resources: [...RESOURCES],
    };
    const data = await this.call<SearchItemsResponse>("searchItems", body);
    return data.searchResult?.items?.[0];
  }

  private async getItem(asin: string): Promise<ApiItem | undefined> {
    const body = {
      itemIds: [asin],
      itemIdType: "ASIN",
      partnerTag: this.config.partnerTag,
      marketplace: this.config.marketplace,
      resources: [...RESOURCES],
    };
    const data = await this.call<GetItemsResponse>("getItems", body);
    return data.itemResults?.items?.find((item) => item.asin === asin) ?? data.itemResults?.items?.[0];
  }

  private async call<T>(operation: "searchItems" | "getItems", body: unknown, retried = false): Promise<T> {
    const token = await this.accessToken();
    await this.limiter.wait();
    const response = await this.fetchImpl(`${API_BASE_URL}/${operation}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "x-marketplace": this.config.marketplace,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: "no-store",
    });

    if (response.status === 401 && !retried) {
      this.token = null; // expired or revoked: get a new one once
      return this.call<T>(operation, body, true);
    }
    if (!response.ok) throw await toError(response, operation);
    return (await response.json()) as T;
  }

  private async accessToken(): Promise<string> {
    if (this.token && this.token.expiresAt > this.now()) return this.token.value;
    if (!this.tokenRequest) {
      this.tokenRequest = this.requestToken().finally(() => {
        this.tokenRequest = null;
      });
    }
    return this.tokenRequest;
  }

  private async requestToken(): Promise<string> {
    const response = await this.fetchImpl(TOKEN_URLS[this.config.version], {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grant_type: "client_credentials",
        client_id: this.config.credentialId,
        client_secret: this.config.credentialSecret,
        scope: TOKEN_SCOPE,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) throw await toError(response, "token");
    const data = (await response.json()) as { access_token?: string; expires_in?: number };
    if (!data.access_token) throw new AmazonApiError("Token response had no access_token", response.status);
    const lifetimeMs = (data.expires_in ?? 3600) * 1000;
    this.token = { value: data.access_token, expiresAt: this.now() + lifetimeMs - TOKEN_SAFETY_MS };
    return data.access_token;
  }
}

function toOffer(giftId: string, item: ApiItem, checkedAt: string): ProductOffer {
  const money = item.offersV2?.listings?.[0]?.price?.money;
  const image = item.images?.primary?.medium;
  const offer: ProductOffer = {
    giftId,
    // Use Amazon's URL exactly as returned: its parameters must not be edited.
    url: item.detailPageURL!,
    source: "amazon",
    asin: item.asin,
    title: item.itemInfo?.title?.displayValue,
    checkedAt,
  };
  if (image?.url) offer.image = { url: image.url, width: image.width, height: image.height };
  if (money && typeof money.amount === "number" && money.currency && money.displayAmount) {
    offer.price = { amount: money.amount, currency: money.currency, display: money.displayAmount };
  }
  return offer;
}

async function toError(response: Response, operation: string): Promise<AmazonApiError> {
  let body: ErrorBody = {};
  try {
    body = (await response.json()) as ErrorBody;
  } catch {
    // body was not JSON
  }
  const message = body.message ?? body.error_description ?? `${operation} failed with HTTP ${response.status}`;
  return new AmazonApiError(message, response.status, body.type ?? body.error, body.reason);
}
