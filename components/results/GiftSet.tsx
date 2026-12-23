"use client";

import { useMemo, useState } from "react";
import { allGifts } from "@/data/gifts";
import { format, t } from "@/content/strings";
import { AMAZON_LINK_REL } from "@/lib/amazon";
import { ageLabel } from "@/lib/fit";
import { reasonFor } from "@/lib/reasons";
import { giftSetFor, type GiftSet as GiftSetValue } from "@/lib/sets";
import type { Answers } from "@/lib/types";
import { Icon } from "../art/Icon";
import { useToast } from "../providers/ToastProvider";
import { buttonClass, sectionTitle } from "../ui/styles";
import { GiftIllustration } from "./GiftIllustration";
import { useProductOffers } from "./useProductOffers";

const money = (value: number) => `$${value}`;

type Props = {
  answers: Answers;
  live: boolean;
  /** Ideas the visitor said are not for them. */
  hidden: ReadonlySet<string>;
  saveMany: (ids: string[]) => void;
  isSaved: (id: string) => boolean;
};

/**
 * "Or make it a gift set": 2–3 smaller gifts from cheaper budget bands whose band limits
 * add up to no more than the budget (see lib/sets.ts). No prices are invented.
 */
export function GiftSet({ answers, live, hidden, saveMany, isSaved }: Props) {
  const toast = useToast();
  const [skipped, setSkipped] = useState<string[]>([]);

  const set: GiftSetValue | null = useMemo(() => {
    const exclude = new Set([...hidden, ...skipped]);
    return giftSetFor(allGifts, answers, exclude) ?? (skipped.length ? giftSetFor(allGifts, answers, hidden) : null);
  }, [answers, hidden, skipped]);

  const gifts = useMemo(() => set?.items.map((item) => item.gift) ?? [], [set]);
  const { offers } = useProductOffers(gifts, live);

  if (!set) return null;
  const count = set.items.length;
  const total = set.min > 0 ? format(t.sets.totalRange, { min: money(set.min), max: money(set.max) }) : format(t.sets.totalUpTo, { max: money(set.max) });
  const allSaved = set.items.every((item) => isSaved(item.gift.id));

  const another = () => {
    const current = set.items.map((item) => item.gift.id);
    // When every combination has been shown, start again from the best set.
    const next = giftSetFor(allGifts, answers, new Set([...hidden, ...skipped, ...current]));
    setSkipped(next ? [...skipped, ...current] : []);
  };

  return (
    <section aria-labelledby="gift-set-heading" className="label-lg bg-panel p-6 sm:p-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="gift-set-heading" className={sectionTitle}>
            {t.sets.title}
          </h2>
          <p className="mt-2 text-lg text-ink-soft">{format(t.sets.lead, { count })}</p>
        </div>
        <p className="ribbon-end bg-primary py-2 ps-5 font-semibold text-on-primary">{total}</p>
      </div>

      <ol className={`mt-7 grid gap-5 sm:grid-cols-2 ${count > 2 ? "lg:grid-cols-3" : ""}`}>
        {set.items.map((item, index) => {
          const offer = offers[item.gift.id];
          return (
            <li key={item.gift.id} className="label-md flex flex-col overflow-hidden border border-line bg-surface">
              <div className={`relative aspect-[16/9] ${count > 2 ? "" : "sm:aspect-[2/1]"}`}>
                <GiftIllustration gift={item.gift} className="absolute inset-0 h-full w-full" />
                <span className="absolute top-4 left-4 rounded-sm bg-surface px-2.5 py-1 text-sm font-semibold text-ink">
                  {format(t.sets.item, { index: index + 1, count })}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5">
                <h3 className="text-xl leading-snug text-heading">{item.gift.name}</h3>
                <p className="text-ink-soft">{reasonFor(item.gift, answers, item.score)}</p>
                <p className="flex flex-wrap gap-x-3 gap-y-1 pb-1">
                  <span className="font-semibold">{t.options.budgets[item.gift.budget]}</span>
                  <span className="border-s border-line-strong/60 ps-3 text-ink-soft">{ageLabel(item.gift)}</span>
                </p>
                {offer ? (
                  <a href={offer.url} target="_blank" rel={AMAZON_LINK_REL} className={buttonClass("secondary", "sm", "mt-auto")}>
                    {t.common.viewOnAmazon}
                    <Icon name="external" className="size-4" />
                    <span className="sr-only">
                      {item.gift.name} {t.common.opensInNewTab}
                    </span>
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-5 text-sm text-ink-soft">{t.sets.bandNote}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={allSaved}
          onClick={() => {
            saveMany(set.items.map((item) => item.gift.id));
            toast.show(format(t.sets.savedToast, { count }));
          }}
          className={buttonClass("primary", "md")}
        >
          <Icon name={allSaved ? "check" : "bookmark"} className="size-4" />
          {allSaved ? t.sets.savedAll : t.sets.saveAll}
        </button>
        <button type="button" onClick={another} className={buttonClass("ghost", "md")}>
          <Icon name="refresh" className="size-4" />
          {t.sets.another}
        </button>
      </div>
    </section>
  );
}
