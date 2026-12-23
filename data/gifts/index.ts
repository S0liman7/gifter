import type { Gift, Interest } from "@/lib/types";
import { animalsGifts } from "./animals";
import { artGifts } from "./art";
import { beautyGifts } from "./beauty";
import { carsGifts } from "./cars";
import { cookingGifts } from "./cooking";
import { fashionGifts } from "./fashion";
import { gamingGifts } from "./gaming";
import { homeGifts } from "./home";
import { musicGifts } from "./music";
import { outdoorsGifts } from "./outdoors";
import { readingGifts } from "./reading";
import { sportsGifts } from "./sports";
import { techGifts } from "./tech";
import { travelGifts } from "./travel";

/** One list per interest file. Add a new file here if you add a new interest. */
export const giftsByFile: Record<Interest, Gift[]> = {
  gaming: gamingGifts,
  animals: animalsGifts,
  sports: sportsGifts,
  music: musicGifts,
  reading: readingGifts,
  cooking: cookingGifts,
  tech: techGifts,
  fashion: fashionGifts,
  beauty: beautyGifts,
  art: artGifts,
  travel: travelGifts,
  home: homeGifts,
  outdoors: outdoorsGifts,
  cars: carsGifts,
};

export const allGifts: Gift[] = Object.values(giftsByFile).flat();

const byId = new Map(allGifts.map((gift) => [gift.id, gift]));

export function getGiftById(id: string): Gift | undefined {
  return byId.get(id);
}
