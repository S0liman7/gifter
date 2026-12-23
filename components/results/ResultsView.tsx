"use client";

import { m, type TargetAndTransition, type Transition } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { allGifts } from "@/data/gifts";
import { format, t } from "@/content/strings";
import { sameAnswers } from "@/lib/answers";
import { boxLook } from "@/lib/box";
import { applyFeedback, reorderAfterLove, replaceInPlace, type Feedback } from "@/lib/feedback";
import { pageOfResults, rankGifts, scoreGift, type RankedGift } from "@/lib/matching";
import type { QuizStep } from "@/lib/quiz";
import { fitLabels } from "@/lib/fit";
import { reasonFor } from "@/lib/reasons";
import { scene } from "@/lib/scene";
import { resultsPath } from "@/lib/share";
import { useAnswers, useFeedback, useSavedGifts } from "@/lib/stores";
import type { Answers, Budget, Gift, Interest } from "@/lib/types";
import { Icon } from "../art/Icon";
import { PageBand } from "../layout/PageBand";
import { useToast } from "../providers/ToastProvider";
import { BoxAnchor } from "../scene/BoxAnchor";
import { NearScreen } from "../ui/NearScreen";
import { useFlip } from "../ui/useFlip";
import { buttonClass, container, pageTitle } from "../ui/styles";
import { AnswerChips } from "./AnswerChips";
import { CardExtras } from "./CardExtras";
import type { CompareItem } from "./CompareDialog";
import { CompareTray } from "./CompareTray";
import { EditAnswerDialog } from "./EditAnswerDialog";
import { Filters } from "./Filters";
import { flyToDock } from "./flyToDock";
import { GiftCard } from "./GiftCard";
import { SavedDock } from "./SavedDock";
import { ShareButton } from "./ShareButton";
import { tearOff } from "./tearOff";
import { useProductOffers } from "./useProductOffers";
import { useReveal } from "./useReveal";

// Tools far down the page, and the compare dialog, load on their own when needed, so the
// first load of the results stays small on slow phones.
const GiftSet = dynamic(() => import("./GiftSet").then((module) => module.GiftSet), { ssr: false });
const CardMessage = dynamic(() => import("./CardMessage").then((module) => module.CardMessage), { ssr: false });
const BirthdayReminder = dynamic(() => import("./BirthdayReminder").then((module) => module.BirthdayReminder), { ssr: false });
const CompareDialog = dynamic(() => import("./CompareDialog").then((module) => module.CompareDialog), { ssr: false });

const PAGE_SIZE = siteConfig.results.count;
const MAX_COMPARE = 3;
const GIFTS_BY_ID: ReadonlyMap<string, Gift> = new Map(allGifts.map((gift) => [gift.id, gift]));

/* Card motion. Springs with a small overshoot; with reduced motion only opacity changes. */
const SPRING: Transition = { type: "spring", stiffness: 230, damping: 21, mass: 0.9 };
const SHOWN: TargetAndTransition = { opacity: 1, y: 0, scale: 1 };
/** During the reveal the Best Match card starts small, down inside the box. */
const BEST_HIDDEN: TargetAndTransition = { opacity: 0, y: 110, scale: 0.4 };
const GRID_HIDDEN: TargetAndTransition = { opacity: 0, y: 36, scale: 0.97 };
/** Without the reveal, cards are readable at once and settle in softly. */
const SOFT_IN: TargetAndTransition = { opacity: 0.35, y: 18, scale: 1 };
const EASE: Transition["ease"] = [0.2, 0.7, 0.3, 1];

function withoutName(answers: Answers): Answers {
  return { ...answers, name: undefined };
}

function listOf(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${t.results.and} ${items[items.length - 1]}`;
}

type Props = {
  /** Answers read from the URL on the server. Never includes a name. */
  initialAnswers: Answers;
  /** True when the Amazon Creators API is switched on (server decides). */
  live: boolean;
};

export function ResultsView({ initialAnswers, live }: Props) {
  const [urlAnswers, setUrlAnswers] = useState<Answers>(initialAnswers);
  const [session, setSession] = useAnswers();
  const [budgetFilter, setBudgetFilter] = useState<Budget[] | null>(null);
  const [interestFilter, setInterestFilter] = useState<Interest | null>(null);
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<QuizStep | null>(null);
  const [pageNote, setPageNote] = useState<string | null>(null);
  const [slots, setSlots] = useState<{ key: string; ids: string[] } | null>(null);
  const [focusGift, setFocusGift] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const bestPlace = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const captureGrid = useFlip(grid);
  const toast = useToast();
  const { isSaved, save, remove, saveMany } = useSavedGifts();
  const { phase, playing, planned, gridStagger } = useReveal();

  // The box opens over the Best Match, which on most screens starts near the bottom edge. While
  // the box flies in, the page slides up far enough to see all of it.
  useEffect(() => {
    const place = bestPlace.current;
    if (!planned || !place) return;
    const room = window.innerHeight - place.getBoundingClientRect().top;
    const wanted = Math.min(window.innerHeight * 0.7, 560);
    if (room < wanted) window.scrollBy({ top: wanted - room, behavior: "smooth" });
  }, [planned]);

  // The name lives only in this tab's sessionStorage. Show it only for the same person.
  const name = sameAnswers(withoutName(session), urlAnswers) ? session.name : undefined;
  const answers = useMemo<Answers>(() => ({ ...urlAnswers, name }), [urlAnswers, name]);

  // The 3D box shows these answers (they can differ from the visitor's own on a shared link).
  useEffect(() => {
    scene.setSource(answers);
  }, [answers]);
  useEffect(() => () => scene.setSource(null), []);

  // "Love it" / "Not for them", kept for these answers in this tab.
  const feedbackKey = resultsPath(urlAnswers);
  const { feedback, toggleLove, reject, restoreRejected } = useFeedback(feedbackKey);

  const updateAnswers = useCallback(
    (next: Answers) => {
      const clean = withoutName(next);
      if (clean.budget !== urlAnswers.budget) setBudgetFilter(null);
      setUrlAnswers(clean);
      setInterestFilter((current) => (current && !clean.interests.includes(current) ? null : current));
      setPage(0);
      setPageNote(null);
      setSession(next);
      const path = resultsPath(clean);
      if (`${window.location.pathname}${window.location.search}` !== path) {
        window.history.replaceState(null, "", path);
      }
    },
    [setSession, urlAnswers.budget],
  );

  const ranking = useMemo(
    () => rankGifts(allGifts, answers, { budgets: budgetFilter ?? undefined, interest: interestFilter }),
    [answers, budgetFilter, interestFilter],
  );

  // Feedback works on top of the ranking; with none, this is the ranking unchanged.
  const adjusted = useMemo(() => applyFeedback(ranking.items, feedback, GIFTS_BY_ID), [ranking.items, feedback]);
  const current = useMemo(() => pageOfResults(adjusted, page, PAGE_SIZE), [adjusted, page]);
  const rankedById = useMemo(() => new Map(ranking.items.map((item) => [item.gift.id, item])), [ranking.items]);

  // The cards on screen. A rejected card is swapped in place, so the others stay put.
  const slotsKey = `${feedbackKey}|${budgetFilter?.join(",") ?? ""}|${interestFilter ?? ""}|${page}`;
  const slotIds = slots?.key === slotsKey ? slots.ids : current.items.map((item) => item.gift.id);
  const shownItems = useMemo(
    () => slotIds.map((id) => rankedById.get(id)).filter((item): item is RankedGift => Boolean(item)),
    [slotIds, rankedById],
  );
  const best = shownItems[0];
  const rest = shownItems.slice(1);
  const shownGifts = useMemo(() => shownItems.map((item) => item.gift), [shownItems]);
  const { offers, loading } = useProductOffers(shownGifts, live);
  const filtersChanged = budgetFilter !== null || interestFilter !== null;
  const activeBudgets = budgetFilter ?? ranking.budgets;
  const hiddenIds = useMemo(() => new Set(feedback.rejected), [feedback.rejected]);
  const hiddenCount = feedback.rejected.filter((id) => rankedById.has(id)).length;

  // After a card is swapped, focus moves to the new card so keyboard users keep their place.
  useEffect(() => {
    if (focusGift) document.getElementById(`gift-${focusGift}`)?.focus({ preventScroll: true });
  }, [focusGift]);

  const who = answers.name
    ? format(t.results.whoName, { name: answers.name })
    : answers.relationship
      ? format(t.results.whoRelationship, { relationship: t.options.relationshipNouns[answers.relationship] })
      : null;
  const heading = who ? format(t.results.heading, { who }) : t.results.headingDefault;

  const from = current.page * PAGE_SIZE + 1;
  const to = current.page * PAGE_SIZE + current.items.length;
  const showing = format(t.results.showingIdeas, { from, to, total: ranking.items.length });

  function toggleBudget(budget: Budget) {
    const base = budgetFilter ?? ranking.budgets;
    const next = base.includes(budget) ? base.filter((b) => b !== budget) : [...base, budget];
    setBudgetFilter(next);
    setPage(0);
    setPageNote(null);
  }

  function chooseInterest(interest: Interest | null) {
    setInterestFilter(interest);
    setPage(0);
    setPageNote(null);
  }

  function resetFilters() {
    setBudgetFilter(null);
    setInterestFilter(null);
    setPage(0);
    setPageNote(null);
  }

  function differentIdeas() {
    const nextPage = page + 1;
    const wrapped = pageOfResults(ranking.items, nextPage, PAGE_SIZE).page === 0;
    setPage(nextPage);
    setPageNote(wrapped ? t.results.differentIdeasEnd : null);
    listHeading.current?.focus({ preventScroll: true });
    listHeading.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function toggleSave(giftId: string, giftName: string, reason: string, card: HTMLElement | null = null) {
    if (isSaved(giftId)) {
      remove(giftId);
      toast.show(format(t.saved.unsavedToast, { name: giftName }));
    } else {
      save(giftId, reason);
      toast.show(format(t.saved.savedToast, { name: giftName }));
      flyToDock(card);
    }
  }

  function nextFeedback(change: (current: Feedback) => Feedback): Feedback {
    return change({ loved: feedback.loved, rejected: feedback.rejected });
  }

  function love(gift: Gift) {
    const wasLoved = feedback.loved.includes(gift.id);
    toggleLove(gift.id);
    if (wasLoved) return;
    const after = nextFeedback(({ loved, rejected }) => ({ loved: [...loved, gift.id], rejected }));
    const ranked = applyFeedback(ranking.items, after, GIFTS_BY_ID);
    captureGrid(); // the cards then glide to their new places
    setSlots({ key: slotsKey, ids: reorderAfterLove(slotIds, ranked, new Set(after.loved)) });
    toast.show(format(t.feedback.lovedNote, { name: gift.name }));
  }

  function notForThem(gift: Gift) {
    const after = nextFeedback(({ loved, rejected }) => ({
      loved: loved.filter((id) => id !== gift.id),
      rejected: [...rejected, gift.id],
    }));
    const ranked = applyFeedback(ranking.items, after, GIFTS_BY_ID);
    const index = slotIds.indexOf(gift.id);
    const ids = replaceInPlace(slotIds, gift.id, ranked);
    tearOff(document.getElementById(`gift-${gift.id}`));
    reject(gift.id);
    setSlots({ key: slotsKey, ids });
    setCompareIds((list) => list.filter((id) => id !== gift.id));
    const replacement = ids.length === slotIds.length ? GIFTS_BY_ID.get(ids[index]!) : undefined;
    toast.show(
      replacement
        ? format(t.feedback.replaced, { old: gift.name, new: replacement.name })
        : format(t.feedback.removedNoMore, { old: gift.name }),
    );
    setFocusGift(replacement?.id ?? ids[Math.min(index, ids.length - 1)] ?? null);
  }

  function showHidden() {
    restoreRejected();
    setSlots(null);
    toast.show(t.feedback.restored);
  }

  function toggleCompare(id: string) {
    setCompareIds((list) => {
      if (list.includes(id)) return list.filter((item) => item !== id);
      if (list.length >= MAX_COMPARE) {
        toast.show(t.compare.full);
        return list;
      }
      return [...list, id];
    });
  }

  const closeCompare = useCallback(() => setCompareOpen(false), []);
  const compareItems: CompareItem[] = compareIds
    .map((id) => GIFTS_BY_ID.get(id))
    .filter((gift): gift is Gift => Boolean(gift))
    .map((gift) => {
      const score = rankedById.get(gift.id)?.score ?? scoreGift(gift, answers);
      return {
        gift,
        reason: reasonFor(gift, answers, score),
        fits: fitLabels(gift, score, answers.occasion),
        offer: offers[gift.id],
        saved: isSaved(gift.id),
      };
    });

  const extrasFor = (gift: Gift) => (
    <CardExtras
      name={gift.name}
      loved={feedback.loved.includes(gift.id)}
      onLove={() => love(gift)}
      onReject={() => notForThem(gift)}
      comparing={compareIds.includes(gift.id)}
      compareFull={compareIds.length >= MAX_COMPARE}
      onCompare={() => toggleCompare(gift.id)}
    />
  );

  const widenedNotice =
    !filtersChanged && ranking.widened
      ? format(ranking.widened.matchesBefore === 0 ? t.results.widenedNone : t.results.widened, {
          count: ranking.widened.matchesBefore,
          budget: t.options.budgetsInline[ranking.widened.from],
          added: listOf(ranking.widened.added.map((b) => t.options.budgetsInline[b])),
        })
      : null;
  const fewNotice =
    !filtersChanged && ranking.items.length > 0 && ranking.items.length < siteConfig.results.minimumMatches
      ? format(t.results.widenedFew, { count: ranking.items.length })
      : null;

  const gridShown = phase === "grid" || phase === "done";
  const gridTransition = (index: number): Transition =>
    playing
      ? { ...SPRING, delay: index * gridStagger }
      : { duration: 0.35, ease: EASE, delay: Math.min(index, 8) * 0.025 };

  return (
    <main id="main" className="pb-32 sm:pb-36">
      <PageBand className="pt-4 pb-7 sm:pt-10 sm:pb-12">
        <div>
          <div className="min-w-0 max-w-4xl">
            <h1 className={`break-words ${pageTitle}`}>{heading}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <p className="text-lg">{format(t.results.resultsCount, { count: ranking.items.length })}</p>
              <ShareButton
                size="sm"
                variant="foilLine"
                path={resultsPath(answers)}
                title={t.results.shareTitle}
                text={format(t.results.shareText, { site: siteConfig.name })}
                copiedMessage={t.results.shareCopied}
              />
            </div>
          </div>
        </div>
        <div className="mt-6">
          <AnswerChips answers={answers} onEdit={setEditing} />
        </div>
      </PageBand>

      <section
        aria-labelledby="ideas-heading"
        aria-busy={playing || undefined}
        // The Best Match is drawn and ticked off as it comes out of the box (motion.css).
        data-reveal={planned ? phase : undefined}
        inert={playing}
        className={`${container} mt-7 sm:mt-10`}
      >
        <h2 id="ideas-heading" ref={listHeading} tabIndex={-1} className="sr-only scroll-mt-6">
          {showing}
        </h2>

        {widenedNotice || fewNotice ? (
          <div role="status" className="mb-6 flex items-start gap-3 border-s-4 border-primary bg-panel px-5 py-4">
            <Icon name="info" className="mt-0.5 size-5 shrink-0 text-primary" />
            <p className="font-medium">{widenedNotice ?? fewNotice}</p>
          </div>
        ) : null}

        <Filters
          budgets={activeBudgets}
          answeredBudget={answers.budget}
          onToggleBudget={toggleBudget}
          interests={answers.interests}
          interest={interestFilter}
          onInterest={chooseInterest}
          changed={filtersChanged}
          onReset={resetFilters}
        />

        <p aria-live="polite" className="sr-only">
          {playing ? t.reveal.opening : format(t.results.resultsLiveFiltered, { count: ranking.items.length, showing })}
          {pageNote ? ` ${pageNote}` : ""}
        </p>

        {best ? (
          <>
            {pageNote ? (
              <p className="mt-6 border-s-4 border-primary bg-panel px-5 py-4 font-medium">{pageNote}</p>
            ) : null}
            <div ref={bestPlace} className="relative mt-6">
              {playing ? (
                <>
                  {/* Where the box opens during the reveal: over the top of the Best Match card. */}
                  <BoxAnchor
                    role="stage"
                    className="pointer-events-none absolute top-0 left-1/2 z-10 h-60 w-72 -translate-x-1/2 -translate-y-6 sm:h-72 sm:w-96"
                  />
                  {phase === "closed" ? (
                    <p className="pointer-events-none absolute top-56 left-1/2 z-10 label-sm -translate-x-1/2 bg-primary px-5 py-2.5 font-semibold whitespace-nowrap text-on-primary sm:top-68">
                      {t.reveal.skipHint}
                    </p>
                  ) : null}
                </>
              ) : null}
            <m.div
              key={`best-${best.gift.id}`}
              initial={playing ? BEST_HIDDEN : SOFT_IN}
              animate={phase === "closed" ? BEST_HIDDEN : SHOWN}
              transition={playing ? SPRING : { duration: 0.4, ease: EASE }}
            >
              <GiftCard
                variant="best"
                headingLevel="h3"
                label={current.page === 0 && !filtersChanged ? t.results.bestMatch : t.results.bestMatchNext}
                gift={best.gift}
                reason={reasonFor(best.gift, answers, best.score)}
                fits={fitLabels(best.gift, best.score, answers.occasion)}
                offer={offers[best.gift.id]!}
                loadingOffer={loading.has(best.gift.id)}
                saved={isSaved(best.gift.id)}
                onToggleSave={(card) => toggleSave(best.gift.id, best.gift.name, reasonFor(best.gift, answers, best.score), card)}
                extras={extrasFor(best.gift)}
              />
            </m.div>
            </div>

            {rest.length > 0 ? (
              <ul ref={grid} className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map(({ gift, score }, index) => {
                  const reason = reasonFor(gift, answers, score);
                  return (
                    <m.li
                      key={gift.id}
                      data-flip={gift.id}
                      initial={playing ? GRID_HIDDEN : SOFT_IN}
                      animate={gridShown ? SHOWN : GRID_HIDDEN}
                      transition={gridTransition(index)}
                    >
                      <GiftCard
                        variant="grid"
                        gift={gift}
                        reason={reason}
                        fits={fitLabels(gift, score, answers.occasion)}
                        offer={offers[gift.id]!}
                        loadingOffer={loading.has(gift.id)}
                        saved={isSaved(gift.id)}
                        onToggleSave={(card) => toggleSave(gift.id, gift.name, reason, card)}
                        extras={extrasFor(gift)}
                      />
                    </m.li>
                  );
                })}
              </ul>
            ) : null}

            {hiddenCount > 0 ? (
              <div className="mt-6 flex justify-center">
                <button type="button" onClick={showHidden} className={buttonClass("ghost", "sm")}>
                  <Icon name="refresh" className="size-4" />
                  {hiddenCount === 1 ? t.feedback.hiddenOne : format(t.feedback.hiddenCount, { count: hiddenCount })}
                </button>
              </div>
            ) : null}

            <div className="mt-10 flex flex-col items-center gap-3 text-center">
              {current.pages > 1 ? (
                <button type="button" onClick={differentIdeas} className={buttonClass("primary", "lg")}>
                  <Icon name="refresh" />
                  {t.results.differentIdeas}
                </button>
              ) : (
                <p className="text-ink-soft">{t.results.allShown}</p>
              )}
              <p className="text-ink-soft">{showing}</p>
              <Link
                href="/about#ranking"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline underline-offset-4"
              >
                <Icon name="info" className="size-4" />
                {t.results.howWePick}
              </Link>
            </div>
          </>
        ) : (
          <EmptyResults filtered={filtersChanged} onReset={resetFilters} />
        )}
      </section>

      {best ? (
        // Far down the page: drawn when the visitor scrolls near, so the first load stays light.
        <NearScreen reserve="56rem" className={`${container} mt-16 flex flex-col gap-6`}>
          <GiftSet answers={answers} live={live} hidden={hiddenIds} saveMany={saveMany} isSaved={isSaved} />
          <div className="grid gap-6 lg:grid-cols-2">
            <CardMessage answers={answers} />
            <BirthdayReminder answers={answers} />
          </div>
        </NearScreen>
      ) : null}

      <CompareTray count={compareIds.length} onOpen={() => setCompareOpen(true)} onClear={() => setCompareIds([])} />
      {compareIds.length > 0 ? (
        <CompareDialog
          open={compareOpen}
          items={compareItems}
          onClose={closeCompare}
          onRemove={(id) => setCompareIds((list) => list.filter((item) => item !== id))}
          onToggleSave={(item) => toggleSave(item.gift.id, item.gift.name, item.reason)}
        />
      ) : null}
      <SavedDock look={boxLook(answers)} show={gridShown} />
      <EditAnswerDialog field={editing} answers={answers} onChange={updateAnswers} onClose={() => setEditing(null)} />
    </main>
  );
}

function EmptyResults({ filtered, onReset }: { filtered: boolean; onReset: () => void }) {
  return (
    <div className="label-lg mt-8 flex flex-col items-center bg-panel px-6 py-14 text-center">
      <svg viewBox="0 0 64 64" className="size-16 text-primary" aria-hidden="true" focusable="false">
        <rect x="12" y="28" width="40" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M8 20h48v9H8z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d="M32 20v34" stroke="currentColor" strokeWidth="3" />
      </svg>
      <h3 className="mt-4 font-display text-3xl font-normal text-heading">{filtered ? t.results.emptyTitle : t.results.noneTitle}</h3>
      <p className="mt-2 max-w-md text-lg text-ink-soft">{filtered ? t.results.emptyBody : t.results.noneBody}</p>
      {filtered ? (
        <button type="button" onClick={onReset} className={buttonClass("primary", "md", "mt-5")}>
          {t.results.filterReset}
        </button>
      ) : (
        <Link href="/quiz" className={buttonClass("primary", "md", "mt-5")}>
          {t.common.startQuiz}
        </Link>
      )}
    </div>
  );
}
