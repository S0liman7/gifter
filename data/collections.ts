import type { CollectionSlug, Gift, Interest, Occasion } from "@/lib/types";
import { COLLECTION_SLUGS } from "@/lib/types";
import { getGiftById } from "./gifts";

/**
 * Gift edits: three real gifts from the data that belong together, one per word of the
 * edit's motif ("Setup → Play → Level up"). The words, story and notes are in
 * content/strings.ts (`edits`), so they can be translated with the rest of the site.
 */
type CollectionData = {
  /** Picks the colors, the paper on the box and the interest the quiz starts with. */
  interest: Interest;
  /** Picks the ribbon on the box. */
  occasion: Occasion;
  /** Gift ids, one per motif word, in the order of the words. */
  picks: readonly [string, string, string];
};

const DATA: Record<CollectionSlug, CollectionData> = {
  gamer: {
    interest: "gaming",
    occasion: "birthday",
    picks: ["gaming-desk-mat", "gaming-headset", "gaming-monitor"],
  },
  "home-cook": {
    interest: "cooking",
    occasion: "just-because",
    picks: ["cooking-spice-sampler", "cooking-dutch-oven", "home-charcuterie-board"],
  },
  reader: {
    interest: "reading",
    occasion: "birthday",
    picks: ["reading-100-books-poster", "reading-kindle-paperwhite", "reading-bookends"],
  },
  outdoors: {
    interest: "outdoors",
    occasion: "birthday",
    picks: ["outdoors-headlamp", "outdoors-trekking-poles", "outdoors-backpacking-tent"],
  },
  "new-home": {
    interest: "home",
    occasion: "new-home",
    picks: ["home-label-maker", "home-snake-plant", "home-dinnerware-set"],
  },
  music: {
    interest: "music",
    occasion: "birthday",
    picks: ["music-turntable", "music-ukulele-kit", "music-usb-microphone"],
  },
};

export type Collection = {
  slug: CollectionSlug;
  /** "01", "02", … in list order. */
  number: string;
  interest: Interest;
  occasion: Occasion;
  gifts: Gift[];
};

function build(slug: CollectionSlug, index: number): Collection {
  const data = DATA[slug];
  const gifts = data.picks.map((id) => {
    const gift = getGiftById(id);
    if (!gift) throw new Error(`Gift edit "${slug}" lists an unknown gift id: ${id}`);
    return gift;
  });
  return { slug, number: String(index + 1).padStart(2, "0"), interest: data.interest, occasion: data.occasion, gifts };
}

export const collections: Collection[] = COLLECTION_SLUGS.map(build);

export function isCollectionSlug(value: string): value is CollectionSlug {
  return (COLLECTION_SLUGS as readonly string[]).includes(value);
}

export function getCollection(slug: string): Collection | undefined {
  return collections.find((collection) => collection.slug === slug);
}

/** The next few edits after this one, wrapping around, for "More edits". */
export function otherCollections(slug: CollectionSlug, count = 3): Collection[] {
  const index = collections.findIndex((collection) => collection.slug === slug);
  return Array.from({ length: Math.min(count, collections.length - 1) }, (_, i) => collections[(index + 1 + i) % collections.length]!);
}
