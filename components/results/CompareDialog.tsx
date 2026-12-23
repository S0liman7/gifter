"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { format, t } from "@/content/strings";
import { AMAZON_LINK_REL, buildAmazonLink } from "@/lib/amazon";
import { ageLabel } from "@/lib/fit";
import type { ProductOffer } from "@/lib/providers/types";
import type { Gift } from "@/lib/types";
import { Icon } from "../art/Icon";
import { buttonClass, iconButton } from "../ui/styles";
import { GiftIllustration } from "./GiftIllustration";

export type CompareItem = {
  gift: Gift;
  reason: string;
  fits: string[];
  offer?: ProductOffer;
  saved: boolean;
};

type Props = {
  open: boolean;
  items: CompareItem[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onToggleSave: (item: CompareItem) => void;
};

/**
 * Up to three ideas side by side. Uses the native <dialog>: focus stays inside, Escape
 * closes, and the page behind is inert. On phones the table scrolls sideways.
 */
export function CompareDialog({ open, items, onClose, onRemove, onToggleSave }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (open && items.length === 0) onClose();
  }, [open, items.length, onClose]);

  const rows: Array<{ label: string; cell: (item: CompareItem) => ReactNode }> = [
    { label: t.compare.rows.why, cell: (item) => <span className="font-semibold">{item.reason}</span> },
    {
      label: t.compare.rows.matches,
      cell: (item) =>
        item.fits.length ? (
          <ul className="flex flex-wrap gap-1">
            {item.fits.map((fit) => (
              <li key={fit} className="rounded-sm bg-primary-soft px-2 py-0.5 text-sm font-medium text-primary">
                {fit}
              </li>
            ))}
          </ul>
        ) : (
          t.compare.noMatches
        ),
    },
    { label: t.compare.rows.budget, cell: (item) => t.options.budgets[item.gift.budget] },
    { label: t.compare.rows.ages, cell: (item) => ageLabel(item.gift) },
    {
      label: t.compare.rows.occasions,
      cell: (item) => item.gift.occasions.map((occasion) => t.options.occasions[occasion]).join(", "),
    },
  ];

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-none overflow-hidden label-sheet border border-b-0 border-line bg-surface p-0 text-ink sm:m-auto sm:max-w-4xl sm:border-b"
    >
      {open ? (
        <div className="flex max-h-[92dvh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-line px-7 py-4">
            <h2 id={titleId} className="text-2xl">
              {t.compare.title}
            </h2>
            <button type="button" onClick={onClose} className={iconButton} aria-label={t.common.close}>
              <Icon name="close" className="size-6" />
            </button>
          </div>
          <div className="overflow-auto px-3 py-4 sm:px-5">
            <table className="w-full min-w-[41rem] table-fixed border-separate border-spacing-x-3 text-start">
              <caption className="sr-only">{t.compare.title}</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-28 align-bottom font-medium text-ink-soft sm:w-32">
                    {t.compare.rows.idea}
                  </th>
                  {items.map((item) => (
                    <th key={item.gift.id} scope="col" className="align-top font-normal">
                      <div className="label-md relative overflow-hidden border border-line bg-surface">
                        <div className="relative aspect-[16/10]">
                          <GiftIllustration gift={item.gift} className="absolute inset-0 h-full w-full" />
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.gift.id)}
                          className="group absolute end-1 top-1 grid size-11 place-items-center"
                          aria-label={`${t.compare.remove}: ${item.gift.name}`}
                        >
                          {/* The tap area stays 44px; only this small disc covers the drawing. */}
                          <span className="grid size-7 place-items-center rounded-full bg-surface text-ink group-hover:text-primary">
                            <Icon name="close" className="size-4" />
                          </span>
                        </button>
                      </div>
                      <p className="mt-2 text-lg leading-snug font-semibold">{item.gift.name}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="border-t border-line py-3 align-top font-medium text-ink-soft">
                      {row.label}
                    </th>
                    {items.map((item) => (
                      <td key={item.gift.id} className="border-t border-line py-3 align-top">
                        {row.cell(item)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td className="border-t border-line" />
                  {items.map((item) => (
                    <td key={item.gift.id} className="border-t border-line pt-3 align-top">
                      <div className="flex flex-col gap-2">
                        <a
                          href={item.offer?.url ?? buildAmazonLink(item.gift)}
                          target="_blank"
                          rel={AMAZON_LINK_REL}
                          className={buttonClass("primary", "sm", "whitespace-nowrap max-sm:px-2")}
                        >
                          {t.common.viewOnAmazon}
                          <Icon name="external" className="size-4" />
                          <span className="sr-only">{t.common.opensInNewTab}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => onToggleSave(item)}
                          aria-pressed={item.saved}
                          aria-label={`${item.saved ? t.common.saved : t.common.save}: ${item.gift.name}`}
                          className={buttonClass("secondary", "sm", item.saved ? "border-primary bg-primary-soft" : "")}
                        >
                          <Icon name="bookmark" className="size-4" filled={item.saved} />
                          {item.saved ? t.common.saved : t.common.save}
                        </button>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
            <p className="mt-3 px-2 text-sm text-ink-soft">{format(t.compare.tray, { count: items.length })}</p>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
