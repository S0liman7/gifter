import Link from "next/link";
import type { CSSProperties } from "react";
import { format, t } from "@/content/strings";
import type { Collection } from "@/data/collections";
import { illustrationColors } from "@/lib/theme";
import { Icon } from "../art/Icon";
import { ArtGroup, artFor } from "../art/kinds";
import { MOTIFS } from "../art/motifs";
import { WordsMotif } from "./WordsMotif";

/** The three picks of an edit as line drawings on round labels, over the edit's wrapping paper. */
function EditArt({ collection }: { collection: Collection }) {
  const { background, motif, disc, line } = illustrationColors(collection.interest);
  const patternId = `edit-paper-${collection.slug}`;
  return (
    <svg viewBox="0 0 320 168" aria-hidden="true" focusable="false" className="h-auto w-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={patternId} width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(-10)">
          <g fill="none" stroke={motif} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: motif }} opacity="0.8">
            <g transform="translate(4 4) scale(0.8)">{MOTIFS[collection.interest]}</g>
            <g transform="translate(32 32) scale(0.8)">{MOTIFS[collection.interest]}</g>
          </g>
        </pattern>
      </defs>
      <rect width="320" height="168" fill={background} />
      <rect width="320" height="168" fill={`url(#${patternId})`} />
      {collection.gifts.map((gift, index) => {
        const cx = 66 + index * 94;
        return (
          <g key={gift.id} className="edit-disc" style={{ "--i": index } as CSSProperties}>
            <circle cx={cx} cy="84" r="41" fill={disc} />
            <circle cx={cx} cy="84" r="37" fill="none" stroke={line} strokeOpacity="0.28" />
            <g transform={`translate(${cx - 22} 62) scale(0.92)`} style={{ color: line }}>
              <ArtGroup art={artFor(gift)} strokeWidth={2.4} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export function CollectionCard({
  collection,
  headingLevel = "h3",
}: {
  collection: Collection;
  headingLevel?: "h2" | "h3";
}) {
  const copy = t.edits[collection.slug];
  const Heading = headingLevel;
  return (
    <Link
      href={`/collections/${collection.slug}`}
      className="group label-lg flex h-full flex-col overflow-hidden border border-line bg-surface transition-[border-color] duration-200 hover:border-primary"
    >
      <EditArt collection={collection} />
      <span className="flex flex-1 flex-col gap-2 px-6 pt-5 pb-4">
        <span className="font-semibold text-primary">{format(t.collections.eyebrow, { number: collection.number })}</span>
        <Heading className="font-display text-[1.75rem] leading-tight font-normal text-heading">{copy.title}</Heading>
        <WordsMotif words={copy.words} className="text-ink" />
        <span className="text-ink-soft">{copy.tagline}</span>
        <span className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-1 font-semibold text-primary underline-offset-4 group-hover:underline">
          {t.collections.open}
          <Icon name="arrowRight" className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </span>
    </Link>
  );
}
