import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { AMAZON_LINK_REL, buildAmazonLink } from "@/lib/amazon";

const settings = { store: "www.amazon.com", tag: "yourtag-20" };

describe("buildAmazonLink", () => {
  it("links straight to the product page when the gift has an ASIN", () => {
    expect(buildAmazonLink({ amazonQuery: "kindle", asin: "B0CFPJYX7P" }, settings)).toBe(
      "https://www.amazon.com/dp/B0CFPJYX7P?tag=yourtag-20",
    );
  });

  it("builds a search link from amazonQuery when there is no ASIN", () => {
    expect(buildAmazonLink({ amazonQuery: "cat window perch suction cups" }, settings)).toBe(
      "https://www.amazon.com/s?k=cat%20window%20perch%20suction%20cups&tag=yourtag-20",
    );
  });

  it("encodes characters that would break the query string", () => {
    const url = buildAmazonLink({ amazonQuery: "salt & pepper grinder 100% steel #1?" }, settings);
    expect(url).toBe(
      "https://www.amazon.com/s?k=salt%20%26%20pepper%20grinder%20100%25%20steel%20%231%3F&tag=yourtag-20",
    );
    expect(new URL(url).searchParams.get("k")).toBe("salt & pepper grinder 100% steel #1?");
  });

  it("leaves the tag parameter out when the tag is empty", () => {
    const noTag = { store: "www.amazon.com", tag: "" };
    expect(buildAmazonLink({ amazonQuery: "uno card game" }, noTag)).toBe("https://www.amazon.com/s?k=uno%20card%20game");
    expect(buildAmazonLink({ amazonQuery: "x", asin: "B0CFPJYX7P" }, noTag)).toBe("https://www.amazon.com/dp/B0CFPJYX7P");
  });

  it("treats a whitespace-only tag as empty", () => {
    expect(buildAmazonLink({ amazonQuery: "uno" }, { store: "www.amazon.com", tag: "   " })).toBe(
      "https://www.amazon.com/s?k=uno",
    );
  });

  it("uses the configured store and cleans up a scheme or trailing slash", () => {
    expect(buildAmazonLink({ amazonQuery: "tea" }, { store: "https://www.amazon.co.uk/", tag: "mytag-21" })).toBe(
      "https://www.amazon.co.uk/s?k=tea&tag=mytag-21",
    );
  });

  it("falls back to search when the ASIN is malformed", () => {
    expect(buildAmazonLink({ amazonQuery: "tea", asin: "not-an-asin" }, settings)).toBe(
      "https://www.amazon.com/s?k=tea&tag=yourtag-20",
    );
  });

  it("normalises a lowercase ASIN", () => {
    expect(buildAmazonLink({ amazonQuery: "x", asin: " b0cfpjyx7p " }, settings)).toBe(
      "https://www.amazon.com/dp/B0CFPJYX7P?tag=yourtag-20",
    );
  });

  it("defaults to the store and tag in config/site.ts", () => {
    const url = new URL(buildAmazonLink({ amazonQuery: "board game" }));
    expect(url.host).toBe(siteConfig.amazon.store);
    expect(url.searchParams.get("tag")).toBe(siteConfig.amazon.tag || null);
  });

  it("marks links as sponsored and noopener", () => {
    expect(AMAZON_LINK_REL.split(" ").sort()).toEqual(["noopener", "sponsored"]);
  });
});
