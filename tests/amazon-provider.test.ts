import { describe, expect, it, vi } from "vitest";
import { API_BASE_URL, AmazonProvider, TOKEN_URLS, type AmazonProviderConfig } from "@/lib/providers/amazon";
import { readAmazonConfig } from "@/lib/providers/index";
import { FallbackProvider, LocalProvider } from "@/lib/providers/local";
import { makeGift } from "./support/make-gift";

type Call = { url: string; init: RequestInit };

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const searchBody = {
  searchResult: {
    items: [
      {
        asin: "B000TEST01",
        detailPageURL: "https://www.amazon.com/dp/B000TEST01?tag=yourtag-20&linkCode=ogi&th=1&psc=1",
        itemInfo: { title: { displayValue: "Cat Window Perch" } },
        images: { primary: { medium: { url: "https://m.media-amazon.com/images/I/test.jpg", width: 160, height: 120 } } },
        offersV2: { listings: [{ price: { money: { amount: 29.99, currency: "USD", displayAmount: "$29.99" } } }] },
      },
    ],
  },
};

function setup(responses: Array<(call: Call) => Response>, overrides: Partial<AmazonProviderConfig> = {}) {
  const calls: Call[] = [];
  let index = 0;
  const fetchMock = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const call = { url: String(url), init: init ?? {} };
    calls.push(call);
    const respond = responses[Math.min(index++, responses.length - 1)]!;
    return respond(call);
  });
  let clock = 1_000_000;
  const provider = new AmazonProvider({
    credentialId: "id-123",
    credentialSecret: "secret-456",
    version: "3.1",
    marketplace: "www.amazon.com",
    partnerTag: "yourtag-20",
    tps: 1000,
    fetch: fetchMock as unknown as typeof fetch,
    now: () => clock,
    sleep: async () => {},
    ...overrides,
  });
  return { provider, calls, advance: (ms: number) => (clock += ms) };
}

const tokenOk = () => jsonResponse(200, { access_token: "Atc|token", token_type: "bearer", expires_in: 3600 });

describe("AmazonProvider (Creators API)", () => {
  it("gets an OAuth token, then searches with the documented request shape", async () => {
    const { provider, calls } = setup([tokenOk, () => jsonResponse(200, searchBody)]);
    const gift = makeGift({ id: "cat-perch", amazonQuery: "cat window perch" });
    const [offer] = await provider.getProducts([gift]);

    expect(calls[0]!.url).toBe(TOKEN_URLS["3.1"]);
    expect(calls[0]!.init.method).toBe("POST");
    expect(JSON.parse(String(calls[0]!.init.body))).toEqual({
      grant_type: "client_credentials",
      client_id: "id-123",
      client_secret: "secret-456",
      scope: "creatorsapi::default",
    });

    expect(calls[1]!.url).toBe(`${API_BASE_URL}/searchItems`);
    const headers = calls[1]!.init.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer Atc|token");
    expect(headers["x-marketplace"]).toBe("www.amazon.com");
    expect(JSON.parse(String(calls[1]!.init.body))).toEqual({
      keywords: "cat window perch",
      itemCount: 1,
      partnerTag: "yourtag-20",
      marketplace: "www.amazon.com",
      resources: ["itemInfo.title", "images.primary.medium", "offersV2.listings.price"],
    });

    expect(offer).toMatchObject({
      giftId: "cat-perch",
      source: "amazon",
      asin: "B000TEST01",
      url: searchBody.searchResult.items[0]!.detailPageURL,
      title: "Cat Window Perch",
      image: { url: "https://m.media-amazon.com/images/I/test.jpg", width: 160, height: 120 },
      price: { amount: 29.99, currency: "USD", display: "$29.99" },
    });
    expect(offer!.checkedAt).toBeTruthy();
  });

  it("uses GetItems for gifts with an ASIN", async () => {
    const { provider, calls } = setup([
      tokenOk,
      () => jsonResponse(200, { itemResults: { items: [{ ...searchBody.searchResult.items[0], asin: "B0CFPJYX7P" }] } }),
    ]);
    await provider.getProducts([makeGift({ asin: "B0CFPJYX7P" })]);
    expect(calls[1]!.url).toBe(`${API_BASE_URL}/getItems`);
    expect(JSON.parse(String(calls[1]!.init.body))).toMatchObject({ itemIds: ["B0CFPJYX7P"], itemIdType: "ASIN" });
  });

  it("caches offers and reuses the token", async () => {
    const { provider, calls, advance } = setup([
      tokenOk,
      () => jsonResponse(200, searchBody),
      tokenOk,
      () => jsonResponse(200, searchBody),
    ]);
    const gift = makeGift();
    await provider.getProducts([gift]);
    await provider.getProducts([gift]);
    expect(calls).toHaveLength(2);

    advance(61 * 60 * 1000); // offers (and the 1-hour token) expire after an hour
    await provider.getProducts([gift]);
    expect(calls.map((c) => c.url.endsWith("/token"))).toEqual([true, false, true, false]);
  });

  it("refreshes the token once on 401", async () => {
    const { provider, calls } = setup([
      tokenOk,
      () => jsonResponse(401, { type: "UnauthorizedException", reason: "TokenExpired", message: "expired" }),
      tokenOk,
      () => jsonResponse(200, searchBody),
    ]);
    const [offer] = await provider.getProducts([makeGift()]);
    expect(offer!.source).toBe("amazon");
    expect(calls).toHaveLength(4);
  });

  it("throws a typed error when the API refuses", async () => {
    const { provider } = setup([
      tokenOk,
      () => jsonResponse(403, { type: "AccessDeniedException", reason: "AssociateNotEligible", message: "not eligible" }),
    ]);
    await expect(provider.getProducts([makeGift()])).rejects.toMatchObject({
      status: 403,
      type: "AccessDeniedException",
      reason: "AssociateNotEligible",
    });
  });
});

describe("FallbackProvider", () => {
  it("falls back to local links gift by gift when the API fails", async () => {
    const { provider } = setup([() => jsonResponse(500, { type: "InternalServerException" })]);
    const onError = vi.fn();
    const fallback = new FallbackProvider(provider, new LocalProvider({ store: "www.amazon.com", tag: "t-20" }), onError);
    const [offer] = await fallback.getProducts([makeGift({ id: "x", amazonQuery: "tea set" })]);
    expect(offer).toEqual({ giftId: "x", url: "https://www.amazon.com/s?k=tea%20set&tag=t-20", source: "local" });
    expect(onError).toHaveBeenCalledOnce();
  });
});

describe("readAmazonConfig", () => {
  it("stays off unless explicitly enabled", () => {
    expect(readAmazonConfig({} as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(readAmazonConfig({ AMAZON_CREATORS_API_ENABLED: "false" } as unknown as NodeJS.ProcessEnv)).toBeNull();
  });

  it("stays off when credentials are missing", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(readAmazonConfig({ AMAZON_CREATORS_API_ENABLED: "true" } as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("reads a complete configuration", () => {
    expect(
      readAmazonConfig({
        AMAZON_CREATORS_API_ENABLED: "true",
        AMAZON_CREATORS_CREDENTIAL_ID: "id",
        AMAZON_CREATORS_CREDENTIAL_SECRET: "secret",
        AMAZON_CREATORS_CREDENTIAL_VERSION: "3.2",
        AMAZON_CREATORS_MARKETPLACE: "www.amazon.co.uk",
        AMAZON_CREATORS_PARTNER_TAG: "uk-21",
        AMAZON_CREATORS_TPS: "2",
      } as unknown as NodeJS.ProcessEnv),
    ).toEqual({
      credentialId: "id",
      credentialSecret: "secret",
      version: "3.2",
      marketplace: "www.amazon.co.uk",
      partnerTag: "uk-21",
      tps: 2,
    });
  });
});
