import { describe, expect, it } from "vitest";
import { t } from "@/content/strings";
import { collections, getCollection, isCollectionSlug, otherCollections } from "@/data/collections";
import { buildAmazonLink } from "@/lib/amazon";
import { TAG_MAX_LENGTH } from "@/lib/box";
import { COLLECTION_SLUGS } from "@/lib/types";

describe("gift edits", () => {
  it("lists every edit once, numbered in order", () => {
    expect(collections.map((c) => c.slug)).toEqual([...COLLECTION_SLUGS]);
    expect(collections.map((c) => c.number)).toEqual(COLLECTION_SLUGS.map((_, i) => String(i + 1).padStart(2, "0")));
  });

  it("has three real, different gifts in every edit", () => {
    for (const collection of collections) {
      expect(collection.gifts).toHaveLength(3);
      expect(new Set(collection.gifts.map((g) => g.id)).size).toBe(3);
    }
  });

  it("has words, notes and a story for every edit", () => {
    for (const collection of collections) {
      const copy = t.edits[collection.slug];
      expect(copy.words).toHaveLength(3);
      expect(copy.notes).toHaveLength(3);
      expect(copy.story.length).toBeGreaterThan(0);
      expect(copy.tag.length, `tag "${copy.tag}" fits on the box`).toBeLessThanOrEqual(TAG_MAX_LENGTH);
      for (const text of [copy.title, copy.tagline, copy.quote, copy.tag, ...copy.words, ...copy.notes, ...copy.story]) {
        expect(text.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("keeps each edit on its theme: most picks share the edit's interest", () => {
    for (const collection of collections) {
      const onTheme = collection.gifts.filter((g) => g.interests.includes(collection.interest));
      expect(onTheme.length, collection.slug).toBeGreaterThanOrEqual(2);
    }
  });

  it("draws the three picks of an edit differently", () => {
    for (const collection of collections) {
      const drawings = collection.gifts.map((g) => g.art ?? g.kind);
      expect(new Set(drawings).size, `${collection.slug}: ${drawings.join(", ")}`).toBe(3);
    }
  });

  it("spans more than one budget band in every edit", () => {
    for (const collection of collections) {
      expect(new Set(collection.gifts.map((g) => g.budget)).size, collection.slug).toBeGreaterThan(1);
    }
  });

  it("gives every pick a working Amazon link", () => {
    for (const gift of collections.flatMap((c) => c.gifts)) {
      expect(buildAmazonLink(gift)).toMatch(/^https:\/\/www\.amazon\.com\//);
    }
  });

  it("finds edits by slug and suggests the others", () => {
    expect(isCollectionSlug("gamer")).toBe(true);
    expect(isCollectionSlug("nope")).toBe(false);
    expect(getCollection("reader")?.slug).toBe("reader");
    expect(getCollection("nope")).toBeUndefined();
    const others = otherCollections("music");
    expect(others).toHaveLength(3);
    expect(others.map((c) => c.slug)).not.toContain("music");
    expect(others[0]?.slug).toBe("gamer");
  });
});
