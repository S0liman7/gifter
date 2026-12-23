"use client";

import Link from "next/link";
import { useRef } from "react";
import { siteConfig } from "@/config/site";
import { getGiftById } from "@/data/gifts";
import { format, t } from "@/content/strings";
import { savedSharePath } from "@/lib/share";
import { useHydrated, useSavedGifts } from "@/lib/stores";
import type { Gift } from "@/lib/types";
import { Icon } from "../art/Icon";
import { PageBand } from "../layout/PageBand";
import { useToast } from "../providers/ToastProvider";
import { GiftCard } from "../results/GiftCard";
import { ShareButton } from "../results/ShareButton";
import { tearOff } from "../results/tearOff";
import { useProductOffers } from "../results/useProductOffers";
import { buttonClass, container, pageTitle } from "../ui/styles";
import { useFlip } from "../ui/useFlip";

type Props = {
  /** Gift ids from a shared link (/saved?gifts=…). Empty for the visitor's own list. */
  sharedIds: string[];
  /** True when the link had a gifts parameter, even if nothing in it was valid. */
  isSharedLink: boolean;
  live: boolean;
};

export function SavedView({ sharedIds, isSharedLink, live }: Props) {
  return isSharedLink ? <SharedList ids={sharedIds} live={live} /> : <MyList live={live} />;
}

function toGifts(ids: string[]): Gift[] {
  return ids.map((id) => getGiftById(id)).filter((gift): gift is Gift => Boolean(gift));
}

const MAIN = "min-h-[calc(100dvh-4.5rem)]";
const BAND = "flex flex-wrap items-end justify-between gap-x-6 gap-y-5 pt-6 pb-10 sm:pt-12 sm:pb-16";

function MyList({ live }: { live: boolean }) {
  const hydrated = useHydrated();
  const { saved, remove } = useSavedGifts();
  const toast = useToast();
  const entries = saved.filter((entry) => getGiftById(entry.id));
  const gifts = toGifts(entries.map((entry) => entry.id));
  const { offers, loading } = useProductOffers(gifts, live);
  const list = useRef<HTMLUListElement>(null);
  const captureList = useFlip(list); // the other cards glide into the gap

  return (
    <main id="main" className={MAIN}>
      <PageBand className={BAND}>
        <div className="max-w-2xl">
          <h1 className={pageTitle}>{t.saved.title}</h1>
          {/* Server-rendered and the largest text on the page, so it paints first on slow phones. */}
          <p className="mt-4 text-lg sm:text-xl">{t.saved.lead}</p>
        </div>
        {hydrated && gifts.length > 0 ? (
          <div className="flex items-center gap-4">
            <p className="font-semibold">{format(t.saved.count, { count: gifts.length })}</p>
            <ShareButton
              variant="foilLine"
              path={savedSharePath(gifts.map((gift) => gift.id))}
              title={t.saved.title}
              text={format(t.saved.shareText, { site: siteConfig.name })}
              label={t.saved.shareList}
            />
          </div>
        ) : null}
      </PageBand>

      <div className={container}>
      {!hydrated ? (
        <div className="label-lg mt-10 h-[22rem] animate-pulse bg-panel" aria-busy="true">
          <p className="sr-only">{t.common.loading}</p>
        </div>
      ) : gifts.length === 0 ? (
        <EmptySaved />
      ) : (
        <ul ref={list} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => {
            const gift = getGiftById(entry.id)!;
            return (
              <li key={gift.id} data-flip={gift.id}>
                <GiftCard
                  variant="grid"
                  gift={gift}
                  reason={entry.reason ?? ""}
                  offer={offers[gift.id]!}
                  loadingOffer={loading.has(gift.id)}
                  saved
                  removable
                  onToggleSave={(card) => {
                    tearOff(card);
                    captureList();
                    remove(gift.id);
                    toast.show(format(t.saved.removed, { name: gift.name }));
                  }}
                />
              </li>
            );
          })}
        </ul>
      )}
      </div>
    </main>
  );
}

function SharedList({ ids, live }: { ids: string[]; live: boolean }) {
  const gifts = toGifts(ids);
  const { isSaved, save, remove, saveMany, saved } = useSavedGifts();
  const hydrated = useHydrated();
  const toast = useToast();
  const { offers, loading } = useProductOffers(gifts, live);
  const allSaved = hydrated && gifts.length > 0 && gifts.every((gift) => saved.some((entry) => entry.id === gift.id));

  return (
    <main id="main" className={MAIN}>
      <PageBand className={BAND}>
        <div>
          <h1 className={pageTitle}>{t.saved.sharedTitle}</h1>
          <p className="mt-4 text-lg sm:text-xl">{t.saved.sharedLead}</p>
        </div>
        {gifts.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={allSaved}
              onClick={() => {
                saveMany(gifts.map((gift) => gift.id));
                toast.show(t.saved.savedAll);
              }}
              className={buttonClass("foil", "md")}
            >
              <Icon name={allSaved ? "check" : "bookmark"} className="size-5" />
              {allSaved ? t.saved.savedAll : t.saved.saveAll}
            </button>
            <Link href="/saved" className={buttonClass("foilLine", "md")}>
              {t.saved.viewMine}
            </Link>
          </div>
        ) : null}
      </PageBand>

      <div className={container}>
      {gifts.length === 0 ? (
        <div className="label-lg mt-10 bg-panel px-6 py-14 text-center">
          <p className="text-lg font-semibold">{t.saved.sharedEmpty}</p>
          <Link href="/quiz" className={buttonClass("primary", "md", "mt-5")}>
            {t.common.startQuiz}
          </Link>
        </div>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gifts.map((gift) => (
            <li key={gift.id}>
              <GiftCard
                variant="grid"
                gift={gift}
                reason=""
                offer={offers[gift.id]!}
                loadingOffer={loading.has(gift.id)}
                saved={isSaved(gift.id)}
                onToggleSave={() => {
                  if (isSaved(gift.id)) {
                    remove(gift.id);
                    toast.show(format(t.saved.unsavedToast, { name: gift.name }));
                  } else {
                    save(gift.id);
                    toast.show(format(t.saved.savedToast, { name: gift.name }));
                  }
                }}
              />
            </li>
          ))}
        </ul>
      )}
      </div>
    </main>
  );
}

function EmptySaved() {
  return (
    <div className="label-lg mt-10 flex h-[22rem] flex-col items-center justify-center bg-panel px-6 text-center">
      <Icon name="bookmark" className="size-12 text-primary" />
      <h2 className="mt-4 text-3xl">{t.saved.emptyTitle}</h2>
      <p className="mt-2 max-w-xs text-ink-soft">{t.saved.emptyBody}</p>
      <Link href="/quiz" className={buttonClass("primary", "lg", "mt-6")}>
        {t.common.startQuiz}
      </Link>
    </div>
  );
}
