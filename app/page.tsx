import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/art/Icon";
import { PaperSheet } from "@/components/art/PaperSheet";
import { CollectionCard } from "@/components/collections/CollectionCard";
import { BoxExamples } from "@/components/home/BoxExamples";
import { ClosingBox } from "@/components/home/ClosingBox";
import { Faq } from "@/components/home/Faq";
import { FirstQuestion } from "@/components/home/FirstQuestion";
import { HomeBox } from "@/components/home/HomeBox";
import { InterestTiles } from "@/components/home/InterestTiles";
import { Steps } from "@/components/home/Steps";
import { TagString } from "@/components/home/TagString";
import { arrowLink, buttonClass, container, sectionTitle } from "@/components/ui/styles";
import { format, t } from "@/content/strings";
import { collections } from "@/data/collections";
import { allGifts } from "@/data/gifts";
import { INTERESTS, OCCASIONS, type Interest } from "@/lib/types";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Real counts from the gift data (computed at build time; the data never reaches the browser here). */
function interestCounts(): Record<Interest, number> {
  const counts = Object.fromEntries(INTERESTS.map((interest) => [interest, 0])) as Record<Interest, number>;
  for (const gift of allGifts) for (const interest of gift.interests) counts[interest] += 1;
  return counts;
}

function SectionHeading({ id, title, lead }: { id: string; title: string; lead?: string }) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className={sectionTitle}>
        {title}
      </h2>
      {lead ? <p className="mt-3 text-lg text-ink-soft">{lead}</p> : null}
    </div>
  );
}

export default function HomePage() {
  const facts = [
    format(t.home.facts.ideas, { count: allGifts.length }),
    format(t.home.facts.range, { interests: INTERESTS.length, occasions: OCCASIONS.length }),
    t.home.facts.ages,
  ];

  return (
    // The closing band meets the footer, so the page ends on the same sheet of paper it starts with.
    <main id="main" className="-mb-20">
      {/* Hero: one sheet of wrapping paper with the headline, the button and the gift. */}
      <section className="paper-band relative isolate overflow-hidden">
        <PaperSheet id="hero-paper" print className="[mask-image:linear-gradient(to_bottom,transparent,black_9rem)]" />
        <div
          className={`${container} grid grid-cols-[min-content_minmax(0,1fr)] items-center gap-x-1 gap-y-5 pt-5 pb-32 sm:grid-cols-[minmax(0,1fr)_14rem] sm:pt-10 sm:pb-44 lg:grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)] lg:gap-x-8`}
        >
          <h1 className="text-[2.65rem] leading-[1.02] sm:text-6xl lg:self-end lg:text-[5.4rem] lg:leading-[0.98]">
            {t.home.title}
          </h1>
          <div className="relative lg:row-span-3">
            <div
              aria-hidden="true"
              className="absolute -inset-[7%] -z-10 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--gifter-foil)_36%,transparent),color-mix(in_srgb,var(--gifter-foil)_12%,transparent)_62%,transparent)] lg:-inset-[9%]"
            />
            <HomeBox className="h-auto w-full lg:aspect-square" />
          </div>
          <p className="col-span-2 max-w-xl text-lg sm:text-xl lg:col-span-1">{t.home.lead}</p>
          <div className="col-span-2 lg:col-span-1 lg:self-start">
            <Link href="/quiz" className={buttonClass("foil", "lg")}>
              {t.home.cta}
              <Icon name="arrowRight" />
            </Link>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
              {facts.map((fact) => (
                <li key={fact} className="flex items-center gap-1.5">
                  <Icon name="check" className="size-4 text-foil" />
                  {fact}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Question 1 is the gift tag tied to the box above it. */}
      <section aria-labelledby="first-question" className={`tag-hang ${container} relative z-10 -mt-24 sm:-mt-32`}>
        <div className="label-lg label-shadow relative border border-line bg-surface px-4 py-6 sm:p-10">
          <TagString />
          <p className="font-semibold text-primary">
            {t.home.firstQuestion} · {format(t.quiz.progress, { current: 1, total: 7 })}
          </p>
          <h2 id="first-question" className={`mt-1 pe-10 ${sectionTitle}`}>
            {t.quiz.steps.relationship.title}
          </h2>
          <div className="mt-6">
            <FirstQuestion />
          </div>
        </div>
      </section>

      <section aria-labelledby="how-it-works" className={`${container} below-fold mt-20 sm:mt-28`}>
        <SectionHeading id="how-it-works" title={t.home.stepsTitle} />
        <Steps />
      </section>

      <section aria-labelledby="wrapping" className="below-fold mt-20 bg-panel pt-14 sm:mt-28 sm:pt-20">
        <div className={container}>
          <SectionHeading id="wrapping" title={t.home.boxesTitle} lead={t.home.boxesLead} />
        </div>
        <div className="mt-10">
          <BoxExamples />
        </div>
      </section>

      <section aria-labelledby="interests" className={`${container} below-fold mt-20 sm:mt-28`}>
        <SectionHeading id="interests" title={t.home.interestsTitle} lead={t.home.interestsLead} />
        <div className="mt-8">
          <InterestTiles counts={interestCounts()} />
        </div>
      </section>

      <section aria-labelledby="edits" className={`${container} below-fold mt-20 sm:mt-28`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading id="edits" title={t.collections.homeTitle} lead={t.collections.homeLead} />
          <Link href="/collections" className={arrowLink}>
            {t.collections.allEdits}
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {collections.slice(0, 3).map((collection) => (
            <li key={collection.slug}>
              <CollectionCard collection={collection} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="why" className={`${container} below-fold mt-20 sm:mt-28`}>
        <SectionHeading id="why" title={t.home.whyTitle} />
        <ul className="mt-8 grid gap-x-14 sm:grid-cols-2">
          {t.home.why.map((item) => (
            <li key={item.title} className="draws flex gap-5 border-t border-line py-7">
              <Icon name={item.icon as IconName} className="mt-0.5 size-9 shrink-0 text-primary" />
              <span>
                <h3 className="text-xl">{item.title}</h3>
                <p className="mt-1 text-ink-soft">{item.body}</p>
              </span>
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap items-center gap-x-2 border-t border-line pt-5 text-ink-soft">
          <span>{t.home.privacy}</span>
          <Link href="/privacy" className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
            {t.nav.privacy}
          </Link>
        </p>
      </section>

      <section
        aria-labelledby="faq"
        className={`${container} below-fold mt-20 grid gap-8 sm:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14`}
      >
        <SectionHeading id="faq" title={t.faq.title} />
        <Faq />
      </section>

      <section aria-labelledby="ready" className="paper-band relative isolate mt-20 overflow-hidden sm:mt-28">
        <PaperSheet id="closing-paper" className="paper-drift [mask-image:linear-gradient(to_bottom,black_70%,transparent_92%)]" />
        <div className={`${container} grid items-center gap-x-10 gap-y-8 py-16 sm:grid-cols-[minmax(0,1fr)_17rem] sm:py-20 lg:grid-cols-[minmax(0,1fr)_23rem]`}>
          <div>
            <h2 id="ready" className="text-[2.4rem] leading-[1.05] sm:text-6xl lg:text-7xl">
              {t.home.ctaTitle}
            </h2>
            <p className="mt-4 max-w-xl text-lg sm:text-xl">{t.home.ctaBody}</p>
            <Link href="/quiz" className={buttonClass("foil", "lg", "mt-8")}>
              {t.home.cta}
              <Icon name="arrowRight" />
            </Link>
          </div>
          <ClosingBox className="mx-auto aspect-square w-full max-w-[15rem] sm:max-w-none" />
        </div>
      </section>
    </main>
  );
}
