"use client";

import { format, t } from "@/content/strings";
import { useSavedGifts } from "@/lib/stores";
import type { Gift } from "@/lib/types";
import { useToast } from "../providers/ToastProvider";
import { GiftCard } from "../results/GiftCard";
import { useProductOffers } from "../results/useProductOffers";

type Props = {
  gifts: Gift[];
  words: readonly string[];
  notes: readonly string[];
  /** True when the Amazon Creators API is switched on (product titles, images and prices). */
  live: boolean;
};

/** The three picks of a gift edit, numbered after the edit's words. */
export function EditPicks({ gifts, words, notes, live }: Props) {
  const { offers, loading } = useProductOffers(gifts, live);
  const { isSaved, save, remove } = useSavedGifts();
  const toast = useToast();

  function toggleSave(gift: Gift, note: string) {
    if (isSaved(gift.id)) {
      remove(gift.id);
      toast.show(format(t.saved.unsavedToast, { name: gift.name }));
    } else {
      save(gift.id, note);
      toast.show(format(t.saved.savedToast, { name: gift.name }));
    }
  }

  return (
    <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {gifts.map((gift, index) => {
        const note = notes[index] ?? "";
        return (
          <li key={gift.id} id={`pick-${index + 1}`} className="scroll-mt-6">
            <GiftCard
              gift={gift}
              reason={note}
              offer={offers[gift.id]!}
              loadingOffer={loading.has(gift.id)}
              variant="grid"
              label={format(t.collections.pickLabel, { number: String(index + 1).padStart(2, "0"), word: words[index] ?? "" })}
              headingLevel="h3"
              saved={isSaved(gift.id)}
              onToggleSave={() => toggleSave(gift, note)}
            />
          </li>
        );
      })}
    </ol>
  );
}
