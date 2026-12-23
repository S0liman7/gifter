import type { Gender, Occasion, Relationship } from "@/lib/types";

/** Shorthand lists used across the gift files. */

/** Suitable whoever it is for, colleagues included. */
export const EVERYONE: Relationship[] = ["friend", "partner", "parent", "sibling", "colleague"];
/** Personal gifts: best for people you are close to. */
export const CLOSE: Relationship[] = ["friend", "partner", "parent", "sibling"];
/** Bigger-ticket gifts usually bought by family or a partner. */
export const FAMILY: Relationship[] = ["partner", "parent", "sibling"];
/** Gifts for children: usually from a family friend or a sibling. */
export const KIDS: Relationship[] = ["friend", "sibling"];

export const ANYONE: Gender[] = ["any"];

/** Birthday, thank-you and just-because: the everyday occasions. */
export const EVERYDAY: Occasion[] = ["birthday", "thank-you", "just-because"];
export const ALL_OCCASIONS: Occasion[] = ["birthday", "graduation", "wedding", "new-home", "thank-you", "just-because"];
