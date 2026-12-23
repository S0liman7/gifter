import type { RankedGift } from "./matching";
import type { Gift } from "./types";

/**
 * "Love it" and "Not for them" on result cards.
 *
 * This works on top of the normal ranking (lib/matching.ts), which stays exactly as it is:
 * - a rejected gift is taken out of the list
 * - gifts like a loved one move up the list, gifts like a rejected one move down
 *
 * Moves are counted in list places, not in score points, so the variety that the ranking
 * mixes in is kept. With no feedback the list comes back unchanged (the same array).
 */

export type Feedback = { loved: string[]; rejected: string[] };

export const EMPTY_FEEDBACK: Feedback = { loved: [], rejected: [] };

/** List places a gift moves for each point of likeness to a loved (up) or rejected (down) gift. */
export const PLACES_PER_POINT = { loved: 3, rejected: 2 } as const;

/** How alike two gifts are: shared follow-up topics count most, then kind, then interests. */
export function likeness(a: Gift, b: Gift): number {
  if (a.id === b.id) return 0;
  let points = 0;
  for (const interest of a.interests) if (b.interests.includes(interest)) points += 1;
  for (const sub of a.subInterests) if (b.subInterests.includes(sub)) points += 2;
  if (a.kind === b.kind) points += 1.5;
  return points;
}

export function hasFeedback(feedback: Feedback): boolean {
  return feedback.loved.length > 0 || feedback.rejected.length > 0;
}

/** The ranked list after feedback: rejected gifts removed, similar gifts moved up or down. */
export function applyFeedback(items: RankedGift[], feedback: Feedback, gifts: ReadonlyMap<string, Gift>): RankedGift[] {
  if (!hasFeedback(feedback)) return items;
  const rejected = new Set(feedback.rejected);
  const loved = feedback.loved.map((id) => gifts.get(id)).filter((gift): gift is Gift => Boolean(gift));
  const disliked = feedback.rejected.map((id) => gifts.get(id)).filter((gift): gift is Gift => Boolean(gift));

  return items
    .map((item, index) => {
      let shift = 0;
      for (const gift of loved) shift += likeness(item.gift, gift) * PLACES_PER_POINT.loved;
      for (const gift of disliked) shift -= likeness(item.gift, gift) * PLACES_PER_POINT.rejected;
      return { item, index, place: index - shift };
    })
    .filter(({ item }) => !rejected.has(item.gift.id))
    .sort((a, b) => a.place - b.place || a.index - b.index)
    .map(({ item }) => item);
}

/** The first gift in `ranked` that is not on screen yet: it takes a rejected card's place. */
export function replacementFor(ranked: RankedGift[], onScreen: ReadonlySet<string>): RankedGift | undefined {
  return ranked.find((item) => !onScreen.has(item.gift.id));
}

/**
 * Swaps a rejected card for the next best idea in the same place, so nothing else on
 * screen jumps. Returns the new list of ids (one shorter when nothing is left to show).
 */
export function replaceInPlace(slots: string[], rejectedId: string, ranked: RankedGift[]): string[] {
  const index = slots.indexOf(rejectedId);
  if (index === -1) return slots;
  const onScreen = new Set(slots);
  const next = replacementFor(ranked, onScreen);
  const copy = [...slots];
  if (next) copy[index] = next.gift.id;
  else copy.splice(index, 1);
  return copy;
}

/**
 * After "Love it": the cards on screen are put in the new order, except the first card
 * (the best match) and the loved cards, which stay where they are so nothing jumps
 * under the pointer.
 */
export function reorderAfterLove(slots: string[], ranked: RankedGift[], loved: ReadonlySet<string>): string[] {
  const order = new Map(ranked.map((item, index) => [item.gift.id, index]));
  const fixed = (id: string, index: number) => index === 0 || loved.has(id);
  const movable = slots
    .filter((id, index) => !fixed(id, index))
    .sort((a, b) => (order.get(a) ?? Number.MAX_SAFE_INTEGER) - (order.get(b) ?? Number.MAX_SAFE_INTEGER));
  let next = 0;
  return slots.map((id, index) => (fixed(id, index) ? id : movable[next++]!));
}
