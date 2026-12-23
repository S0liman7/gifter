import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/art/Icon";
import { CollectionCard } from "@/components/collections/CollectionCard";
import { PageBand } from "@/components/layout/PageBand";
import { buttonClass, container, sectionTitle } from "@/components/ui/styles";
import { format, t } from "@/content/strings";
import { collections } from "@/data/collections";
import { allGifts } from "@/data/gifts";

export const metadata: Metadata = {
  title: t.meta.collectionsTitle,
  description: t.meta.collectionsDescription,
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  return (
    <main id="main">
      <PageBand className="pt-6 pb-12 sm:pt-14 sm:pb-20">
        <h1 className="text-[3.2rem] leading-none sm:text-8xl">{t.collections.title}</h1>
        <p className="mt-5 max-w-2xl text-lg sm:text-xl">{t.collections.lead}</p>
        {/* On phones the edits themselves come right after this, so the list would only be in the way. */}
        <ul className="mt-6 hidden flex-wrap gap-x-7 gap-y-1 sm:flex" aria-label={t.collections.title}>
          {collections.map((collection) => (
            <li key={collection.slug}>
              <Link
                href={`#edit-${collection.slug}`}
                className="inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-8 hover:underline"
              >
                <span className="font-normal opacity-85">{collection.number}</span>
                {t.edits[collection.slug].title}
              </Link>
            </li>
          ))}
        </ul>
      </PageBand>

      <section aria-label={t.collections.title} className={`${container} mt-10 sm:mt-14`}>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection) => (
            <li key={collection.slug} id={`edit-${collection.slug}`} className="scroll-mt-6">
              <CollectionCard collection={collection} headingLevel="h2" />
            </li>
          ))}
        </ul>
        <p className="mt-6 text-ink-soft">{format(t.collections.note, { count: allGifts.length })}</p>
      </section>

      <section aria-labelledby="quiz-cta" className={`${container} mt-16 sm:mt-24`}>
        <div className="label-lg flex flex-col items-start gap-6 bg-panel px-7 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-12 sm:py-12">
          <div className="max-w-xl">
            <h2 id="quiz-cta" className={sectionTitle}>
              {t.collections.personalTitle}
            </h2>
            <p className="mt-3 text-lg text-ink-soft">{t.home.ctaBody}</p>
          </div>
          <Link href="/quiz" className={buttonClass("primary", "lg", "shrink-0")}>
            {t.home.cta}
            <Icon name="arrowRight" />
          </Link>
        </div>
      </section>
    </main>
  );
}
