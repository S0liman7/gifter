export const RELATIONSHIPS = ["friend", "partner", "parent", "sibling", "colleague"] as const;
export type Relationship = (typeof RELATIONSHIPS)[number];

export const GENDERS = ["male", "female", "any"] as const;
/** "any" means "no preference" in answers and "suits anyone" on a gift. */
export type Gender = (typeof GENDERS)[number];

export const AGE_BANDS = ["0-3", "4-7", "8-12", "13-17", "18-25", "26-40", "41-60", "60plus"] as const;
export type AgeBand = (typeof AGE_BANDS)[number];

export const INTERESTS = [
  "gaming",
  "animals",
  "sports",
  "music",
  "reading",
  "cooking",
  "tech",
  "fashion",
  "beauty",
  "art",
  "travel",
  "home",
  "outdoors",
  "cars",
] as const;
export type Interest = (typeof INTERESTS)[number];

export const OCCASIONS = ["birthday", "graduation", "wedding", "new-home", "thank-you", "just-because"] as const;
export type Occasion = (typeof OCCASIONS)[number];

export const BUDGETS = ["under25", "25-50", "50-100", "100-200", "200plus"] as const;
export type Budget = (typeof BUDGETS)[number];

/** Hand-picked gift edits (`/collections/<slug>`), in the order they are listed. */
export const COLLECTION_SLUGS = ["gamer", "home-cook", "reader", "outdoors", "new-home", "music"] as const;
export type CollectionSlug = (typeof COLLECTION_SLUGS)[number];

/** Rough kind of object, used to keep results varied and to pick a card illustration. */
export const GIFT_KINDS = [
  "book",
  "game",
  "controller",
  "gadget",
  "audio",
  "camera",
  "toy",
  "plush",
  "apparel",
  "accessory",
  "watch",
  "jewelry",
  "bag",
  "kitchen",
  "mug",
  "food",
  "candle",
  "decor",
  "cozy",
  "plant",
  "light",
  "art",
  "craft",
  "stationery",
  "tool",
  "gear",
  "care",
  "ball",
  "music",
  "pet",
  "car",
] as const;
export type GiftKind = (typeof GIFT_KINDS)[number];

/** More specific drawings a gift can use instead of its kind's (see `Gift.art`). */
export const EXTRA_ARTS = [
  "monitor",
  "deskmat",
  "tent",
  "poles",
  "headlamp",
  "turntable",
  "ukulele",
  "microphone",
  "poster",
  "bookends",
  "plates",
  "labelmaker",
  "board",
] as const;
export type GiftArt = GiftKind | (typeof EXTRA_ARTS)[number];

/**
 * A sub-interest id is namespaced by its interest, e.g. "gaming:pc" or "animals:cat".
 * The full list lives in `lib/quiz.ts`.
 */
export type SubInterestId = `${Interest}:${string}`;

export type Gift = {
  id: string;
  name: string;
  description: string;
  interests: Interest[];
  subInterests: SubInterestId[];
  /** Youngest age the gift is safe and suitable for. 0 = safe for babies (no small parts). */
  ageMin: number;
  ageMax: number;
  genders: Gender[];
  occasions: Occasion[];
  relationships: Relationship[];
  budget: Budget;
  /** Specific search words for the Amazon search link. */
  amazonQuery: string;
  /** Optional exact Amazon product. Only add ASINs you have checked on Amazon. */
  asin?: string;
  /** Kind of object: keeps the result list varied and picks the card illustration. */
  kind: GiftKind;
  /** Optional: a more specific drawing than the kind's. The kind still keeps results varied. */
  art?: GiftArt;
};

/** What the quiz collects. `name` stays on this device and is never put in a URL. */
export type Answers = {
  relationship?: Relationship;
  name?: string;
  gender?: Gender;
  age?: AgeBand;
  interests: Interest[];
  subInterests: SubInterestId[];
  occasion?: Occasion;
  budget?: Budget;
};

export const EMPTY_ANSWERS: Answers = { interests: [], subInterests: [] };
