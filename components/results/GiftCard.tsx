"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { format, t } from "@/content/strings";
import { AMAZON_LINK_REL } from "@/lib/amazon";
import { ageLabel } from "@/lib/fit";
import type { ProductOffer } from "@/lib/providers/types";
import type { Gift } from "@/lib/types";
import { Icon } from "../art/Icon";
import { tiltLeave, tiltMove } from "../ui/cardTilt";
import { buttonClass } from "../ui/styles";
import { GiftIllustration } from "./GiftIllustration";

type Props = {
  gift: Gift;
  reason: string;
  offer: ProductOffer;
  loadingOffer?: boolean;
  variant: "best" | "grid";
  label?: string;
  headingLevel?: "h2" | "h3";
  saved: boolean;
  /** Gets the card element, so a saved card can fly into the corner box. */
  onToggleSave: (card: HTMLElement | null) => void;
  /** Replaces Save with Remove (saved-gifts page). */
  removable?: boolean;
  /** Answers this gift matched ("Cat", "New home"), shown as "Why it fits". */
  fits?: string[];
  /** Extra controls under the actions ("Love it", "Not for them", "Compare"). */
  extras?: ReactNode;
  /** Light 3D tilt toward the mouse (on by default). */
  tilt?: boolean;
};

function FitList({ fits, showLabel }: { fits: string[]; showLabel: boolean }) {
  if (fits.length === 0) return null;
  return (
    <div>
      <p className={showLabel ? "mb-2 text-ink-soft" : "sr-only"}>{t.results.fitsLabel}</p>
      {/* On the Best Match the checks are ticked off one after another. */}
      <ul className={`flex flex-wrap gap-1.5 ${showLabel ? "ticks" : ""}`}>
        {fits.map((fit, index) => (
          <li
            key={fit}
            style={{ "--i": index } as CSSProperties}
            className="inline-flex items-center gap-1 rounded-sm bg-primary-soft px-2 py-0.5 text-sm font-medium text-primary"
          >
            <Icon name="check" className="size-3.5" />
            {fit}
          </li>
        ))}
      </ul>
    </div>
  );
}

function OfferMedia({ gift, offer, loading, className }: { gift: Gift; offer: ProductOffer; loading?: boolean; className: string }) {
  if (offer.image?.url) {
    return (
      // Product images come only from the Amazon Creators API when it is switched on.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={offer.image.url}
        alt=""
        width={offer.image.width}
        height={offer.image.height}
        loading="lazy"
        className={`${className} bg-surface object-contain p-4`}
      />
    );
  }
  return (
    <div className={`${className} relative overflow-hidden`}>
      <GiftIllustration gift={gift} className="absolute inset-0 h-full w-full" />
      {loading ? <span className="absolute inset-x-6 bottom-3 h-1.5 animate-pulse rounded-full bg-surface/70" /> : null}
    </div>
  );
}

function PriceOrBudget({ gift, offer }: { gift: Gift; offer: ProductOffer }) {
  if (offer.price && offer.checkedAt) {
    const time = new Date(offer.checkedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
    return (
      <p className="text-sm">
        <span className="font-semibold">{format(t.results.priceAsOf, { price: offer.price.display, time })}</span>
        <span className="block text-xs text-ink-soft">{t.results.priceNote}</span>
      </p>
    );
  }
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="font-semibold text-ink">{format(t.results.budgetBand, { band: t.options.budgets[gift.budget] })}</span>
      <span className="border-s border-line-strong/60 ps-3 text-ink-soft">{ageLabel(gift)}</span>
    </p>
  );
}

function Actions({
  gift,
  offer,
  saved,
  onSave,
  removable,
  compact,
}: Pick<Props, "gift" | "offer" | "saved" | "removable"> & { compact: boolean; onSave: () => void }) {
  const saveLabel = removable ? t.common.remove : saved ? t.common.saved : t.common.save;
  // The Best Match card has bigger buttons, but only where they fit on one line.
  const roomy = compact ? "" : "sm:min-h-12 sm:px-5 sm:text-base";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={offer.url}
        target="_blank"
        rel={AMAZON_LINK_REL}
        className={buttonClass("primary", "sm", `flex-1 whitespace-nowrap max-sm:px-3 sm:flex-none ${roomy}`)}
      >
        {t.common.viewOnAmazon}
        <Icon name="external" className="size-4" />
        <span className="sr-only">{t.common.opensInNewTab}</span>
      </a>
      <button
        type="button"
        onClick={onSave}
        aria-pressed={removable ? undefined : saved}
        aria-label={`${saveLabel}: ${gift.name}`}
        className={buttonClass("secondary", "sm", `max-sm:px-3 ${roomy} ${saved && !removable ? "border-primary bg-primary-soft" : ""}`)}
      >
        <Icon name={removable ? "trash" : "bookmark"} className={`size-4 ${saved && !removable ? "stamped" : ""}`} filled={saved && !removable} />
        <span>{saveLabel}</span>
      </button>
    </div>
  );
}

export function GiftCard(props: Props) {
  const { gift, reason, offer, loadingOffer, variant, label, headingLevel = "h3", fits = [], extras, tilt = true } = props;
  const card = useRef<HTMLElement>(null);
  const actions = {
    gift,
    offer,
    saved: props.saved,
    removable: props.removable,
    onSave: () => props.onToggleSave(card.current),
  };
  const tiltProps = tilt ? { onPointerMove: tiltMove, onPointerLeave: tiltLeave } : {};
  const extraRow = extras ? <div className="border-t border-line pt-2">{extras}</div> : null;
  const Heading = headingLevel;
  const title = gift.name;
  const amazonTitle =
    offer.source === "amazon" && offer.title ? (
      <p className="line-clamp-2 text-xs text-ink-soft">{format(t.results.amazonTitle, { title: offer.title })}</p>
    ) : null;

  if (variant === "best") {
    return (
      <article
        ref={card}
        id={`gift-${gift.id}`}
        tabIndex={-1}
        {...tiltProps}
        className={`draws-best label-lg grid overflow-hidden border border-line bg-surface outline-offset-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] ${tilt ? "card-tilt" : ""}`}
      >
        <OfferMedia gift={gift} offer={offer} loading={loadingOffer} className="aspect-[2/1] w-full sm:aspect-[16/9] md:aspect-auto md:min-h-80" />
        <div className="flex flex-col gap-4 px-5 pt-5 pb-6 sm:px-10 sm:pt-9 sm:pb-8">
          {label ? <p className="ribbon-end w-fit bg-primary py-1.5 ps-4 font-semibold text-on-primary">{label}</p> : null}
          <div>
            <Heading className="font-display text-[1.9rem] leading-[1.1] font-normal text-heading sm:text-[2.5rem]">{title}</Heading>
            {reason ? <p className="mt-3 text-lg font-semibold text-ink sm:text-xl">{reason}</p> : null}
            <p className="mt-2 text-lg text-ink-soft">{gift.description}</p>
          </div>
          <FitList fits={fits} showLabel />
          {amazonTitle}
          <PriceOrBudget gift={gift} offer={offer} />
          <div className="mt-auto flex flex-col gap-3">
            <Actions {...actions} compact={false} />
            {extraRow}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      ref={card}
      id={`gift-${gift.id}`}
      tabIndex={-1}
      {...tiltProps}
      className={`draws-item label-lg flex h-full flex-col overflow-hidden border border-line bg-surface outline-offset-4 ${tilt ? "card-tilt" : ""}`}
    >
      <OfferMedia gift={gift} offer={offer} loading={loadingOffer} className="aspect-[16/10] w-full" />
      <div className="flex flex-1 flex-col gap-3 px-5 pt-5 pb-5 sm:px-6">
        <div>
          {label ? <p className="mb-1 font-semibold text-primary">{label}</p> : null}
          <Heading className="text-[1.3rem] leading-snug text-heading">{title}</Heading>
          {reason ? <p className="mt-1 font-medium text-ink">{reason}</p> : null}
          <p className="mt-1 line-clamp-2 text-ink-soft">{gift.description}</p>
        </div>
        <FitList fits={fits} showLabel={false} />
        {amazonTitle}
        <PriceOrBudget gift={gift} offer={offer} />
        <div className="mt-auto flex flex-col gap-2 pt-1">
          <Actions {...actions} compact />
          {extraRow}
        </div>
      </div>
    </article>
  );
}
