import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/art/Icon";
import { artFor } from "@/components/art/kinds";
import { GiftBox } from "@/components/box/GiftBox";
import { CollectionCard } from "@/components/collections/CollectionCard";
import { EditPicks } from "@/components/collections/EditPicks";
import { PersonalCta } from "@/components/collections/PersonalCta";
import { WordsMotif } from "@/components/collections/WordsMotif";
import { PageBand } from "@/components/layout/PageBand";
import { arrowLink, buttonClass, container, sectionTitle } from "@/components/ui/styles";
import { format, t } from "@/content/strings";
import { allGifts } from "@/data/gifts";
import { getCollection, otherCollections } from "@/data/collections";
import { isLiveProductsEnabled } from "@/lib/providers";
import { COLLECTION_SLUGS } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return COLLECTION_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = getCollection((await params).slug);
  if (!collection) return {};
  const copy = t.edits[collection.slug];
  return {
    title: format(t.meta.editTitle, { title: copy.title }),
    description: copy.tagline,
    alternates: { canonical: `/collections/${collection.slug}` },
  };
}

export default async function EditPage({ params }: Props) {
  const collection = getCollection((await params).slug);
  if (!collection) notFound();
  const copy = t.edits[collection.slug];
  const look = { interests: [collection.interest], occasion: collection.occasion, tag: copy.tag };

  return (
    <main id="main">
      {/* Hero: the edit's name, its three words and the box opening with the picks. */}
      <PageBand className="grid items-center gap-8 pt-4 pb-12 sm:pt-10 sm:pb-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
        <div>
          <p className="flex flex-wrap items-center gap-x-2 font-medium">
            <Link href="/collections" className="inline-flex min-h-11 items-center underline underline-offset-4">
              {t.collections.title}
            </Link>
            <span aria-hidden="true">/</span>
            <span>{format(t.collections.eyebrow, { number: collection.number })}</span>
          </p>
          <h1 id="edit-title" className="mt-1 text-[3rem] leading-none sm:text-7xl lg:text-[5.2rem]">
            {copy.title}
          </h1>
          <WordsMotif words={copy.words} className="mt-5 text-lg text-foil sm:text-2xl" />
          <p className="mt-4 max-w-xl text-lg sm:text-xl">{copy.tagline}</p>
          <a href="#picks" className={buttonClass("foil", "lg", "mt-7")}>
            {t.collections.seePicks}
            <Icon name="arrowRight" className="size-5 rotate-90" />
          </a>
        </div>
        <div className="relative px-2 sm:px-8">
          <div
            aria-hidden="true"
            className="absolute -inset-[6%] -z-10 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--gifter-foil)_30%,transparent),transparent)]"
          />
          <GiftBox look={look} mode="open" items={collection.gifts.map(artFor)} className="mx-auto h-auto w-full max-w-md" />
        </div>
      </PageBand>

      {/* Story: a quote beside the reason for the edit. */}
      <section aria-labelledby="story-title" className={`${container} mt-14 sm:mt-20`}>
        <h2 id="story-title" className="sr-only">
          {t.collections.storyTitle}
        </h2>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <blockquote className="font-display text-[2.1rem] leading-[1.14] text-balance text-heading sm:text-5xl sm:leading-[1.1]">
            {copy.quote}
          </blockquote>
          <div className="space-y-4 text-lg text-ink-soft">
            {copy.story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* The three picks. */}
      <section id="picks" aria-labelledby="picks-title" className={`${container} mt-14 scroll-mt-6 sm:mt-20`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 id="picks-title" className={sectionTitle}>
              {t.collections.picksTitle}
            </h2>
            <p className="mt-3 text-lg text-ink-soft">{t.collections.picksLead}</p>
          </div>
          <WordsMotif words={copy.words} className="text-primary" />
        </div>
        <div className="mt-8">
          <EditPicks gifts={collection.gifts} words={copy.words} notes={copy.notes} live={isLiveProductsEnabled()} />
        </div>
        <p className="mt-6 text-ink-soft">{format(t.collections.note, { count: allGifts.length })}</p>
      </section>

      <section aria-labelledby="personal" className={`${container} mt-14 sm:mt-20`}>
        <PersonalCta interest={collection.interest} />
      </section>

      <section aria-labelledby="more-title" className={`${container} below-fold mt-14 sm:mt-20`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="more-title" className={sectionTitle}>
            {t.collections.moreTitle}
          </h2>
          <Link href="/collections" className={arrowLink}>
            {t.collections.allEdits}
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {otherCollections(collection.slug).map((other) => (
            <li key={other.slug}>
              <CollectionCard collection={other} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
