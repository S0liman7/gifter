"use client";

import { useEffect, useRef } from "react";
import { LOOKS, type LookName } from "@/config/site";
import { t } from "@/content/strings";
import { LOOK_NAMES, paintStatusBar } from "@/lib/look";
import { unrollLook } from "@/lib/unroll";
import { useLook } from "@/lib/useLook";
import { Icon } from "../art/Icon";
import { MOTIFS } from "../art/motifs";

const PANEL = "paper-picker";

/** Three paper samples held like a fan; the one in front is the paper the site is wearing. */
function PaperFan({ look }: { look: LookName }) {
  const others = LOOK_NAMES.filter((name) => name !== look);
  const cards = [
    { name: others[0], className: "paper-fan-left" },
    { name: others[1], className: "paper-fan-right" },
    { name: look, className: "" },
  ];
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className="size-8 overflow-visible">
      {cards.map(({ name, className }) =>
        name ? (
          <g key={name} className={className}>
            <rect x="10.5" y="4.5" width="11" height="22" rx="2" fill={LOOKS[name].colors.paper} stroke="var(--gifter-foil)" strokeWidth="1.8" />
            <path d="M16 5.5v20" stroke={LOOKS[name].colors.stamp} strokeWidth="2.6" />
          </g>
        ) : null,
      )}
    </svg>
  );
}

/** A strip of one look's paper with its ribbon. */
function PaperStrip({ look }: { look: LookName }) {
  const { paper, foil, stamp } = LOOKS[look].colors;
  return (
    <svg viewBox="0 0 88 52" aria-hidden="true" focusable="false" className="label-sm h-13 w-22 shrink-0">
      <rect width="88" height="52" fill={paper} />
      <g fill="none" stroke={foil} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" style={{ color: foil }}>
        <g transform="translate(8 4) rotate(-8 12 12) scale(0.9)">{MOTIFS.outdoors}</g>
        <g transform="translate(31 23) rotate(9 12 12) scale(0.9)">{MOTIFS.music}</g>
        <g transform="translate(-9 28) rotate(9 12 12) scale(0.9)">{MOTIFS.sports}</g>
        <g transform="translate(40 -7) rotate(-8 12 12) scale(0.9)">{MOTIFS.reading}</g>
      </g>
      <rect x="66" width="9" height="52" fill={stamp} />
    </svg>
  );
}

/**
 * "Change the paper": a button in the header that opens the three looks. Picking one closes the
 * panel, unrolls the new paper over the page (the 3D gift box turns and gets re-wrapped) and keeps
 * it in this browser. The panel is a native popover, so Esc and a click elsewhere close it too.
 */
export function PaperPicker() {
  const look = useLook();
  const panel = useRef<HTMLDivElement>(null);

  // A look kept from the last visit is on the page before React starts; the status bar follows here.
  useEffect(paintStatusBar, []);

  return (
    <>
      <button
        type="button"
        popoverTarget={PANEL}
        aria-label={t.paper.button}
        title={t.paper.button}
        className="paper-fan label-sm grid size-11 shrink-0 place-items-center"
      >
        <PaperFan look={look} />
      </button>
      <div ref={panel} id={PANEL} popover="auto" role="group" aria-labelledby={`${PANEL}-title`} className="paper-picker label-md border border-line bg-surface p-3 text-ink shadow-float">
        <p id={`${PANEL}-title`} className="px-2 pt-1 pb-2 font-display text-2xl text-heading">
          {t.paper.title}
        </p>
        <ul className="space-y-1">
          {LOOK_NAMES.map((name) => (
            <li key={name}>
              <button
                type="button"
                aria-pressed={look === name}
                onClick={() => {
                  panel.current?.hidePopover();
                  unrollLook(name);
                }}
                className="label-sm flex w-full items-center gap-4 p-2 text-start font-semibold transition-colors duration-200 hover:bg-primary-soft aria-pressed:bg-primary-soft"
              >
                <PaperStrip look={name} />
                <span className="flex-1 leading-tight">{t.paper.looks[name]}</span>
                <span className="size-6 shrink-0 text-primary">{look === name ? <Icon name="check" className="stamped size-6" /> : null}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
