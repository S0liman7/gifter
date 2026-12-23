import type { ReactNode } from "react";
import type { Gift, GiftArt, GiftKind } from "@/lib/types";

/**
 * Line illustrations for each kind of gift, on a 48×48 grid. Used on gift cards and
 * for the items that pop out of the box. These are original drawings, not product photos.
 */
export const KIND_ART: Record<GiftKind, ReactNode> = {
  book: (
    <>
      <path d="M6 13c6-2.4 12-2 18 1.6v23c-6-3.4-12-3.8-18-1.6zM42 13c-6-2.4-12-2-18 1.6v23c6-3.4 12-3.8 18-1.6z" />
      <path d="M10 19.5c3-.8 6-.6 9 .8M10 25c3-.8 6-.6 9 .8M29 20.3c3-1.4 6-1.6 9-.8" />
    </>
  ),
  game: (
    <>
      <rect x="9" y="9" width="30" height="30" rx="7" />
      <circle cx="17.5" cy="17.5" r="2.4" fill="currentColor" />
      <circle cx="24" cy="24" r="2.4" fill="currentColor" />
      <circle cx="30.5" cy="30.5" r="2.4" fill="currentColor" />
    </>
  ),
  controller: (
    <>
      <path d="M14 16h20c6 0 9 4.6 10 11.4l.6 4.4c.5 3.6-3.4 5.8-6.2 3.3L34 31H14l-4.4 4.1c-2.8 2.5-6.7.3-6.2-3.3L4 27.4C5 20.6 8 16 14 16z" />
      <path d="M14 21.5v7M10.5 25h7" />
      <circle cx="32" cy="23" r="1.6" fill="currentColor" />
      <circle cx="36" cy="27" r="1.6" fill="currentColor" />
    </>
  ),
  gadget: (
    <>
      <rect x="13" y="5" width="22" height="38" rx="4.5" />
      <path d="M21 37.5h6M13 11h22M13 32h22" />
    </>
  ),
  audio: (
    <>
      <path d="M9 30v-5a15 15 0 0 1 30 0v5" />
      <rect x="6" y="27" width="9" height="14" rx="3.5" />
      <rect x="33" y="27" width="9" height="14" rx="3.5" />
    </>
  ),
  camera: (
    <>
      <rect x="5" y="14" width="38" height="26" rx="5" />
      <path d="M16 14l2.5-5h11l2.5 5" />
      <circle cx="24" cy="27" r="7.5" />
      <circle cx="36.5" cy="20" r="1.4" fill="currentColor" />
    </>
  ),
  toy: (
    <>
      <rect x="7" y="25" width="15" height="15" rx="2.5" />
      <rect x="26" y="25" width="15" height="15" rx="2.5" />
      <rect x="16.5" y="9" width="15" height="15" rx="2.5" />
      <path d="M12 25v-2.4M17 25v-2.4M31 25v-2.4M36 25v-2.4M21.5 9V6.6M26.5 9V6.6" />
    </>
  ),
  plush: (
    <>
      <circle cx="14" cy="14" r="5" />
      <circle cx="34" cy="14" r="5" />
      <circle cx="24" cy="26" r="13" />
      <ellipse cx="24" cy="31" rx="5.5" ry="4" />
      <circle cx="19" cy="23" r="1.5" fill="currentColor" />
      <circle cx="29" cy="23" r="1.5" fill="currentColor" />
      <path d="M23 30h2" />
    </>
  ),
  apparel: (
    <path d="M17 7.5 8 12.6l3 8.4 4.4-2V41h17.2V19l4.4 2 3-8.4-9-5.1c-1 3.4-3.8 5.4-7 5.4s-6-2-7-5.4z" />
  ),
  accessory: (
    <>
      <circle cx="14.5" cy="26" r="7.5" />
      <circle cx="33.5" cy="26" r="7.5" />
      <path d="M22 24.6c1.3-1.3 2.7-1.3 4 0M7 24.5 4.5 17M41 24.5l2.5-7.5" />
    </>
  ),
  watch: (
    <>
      <rect x="13" y="14" width="22" height="20" rx="6" />
      <path d="M17 14l1.6-8h10.8l1.6 8M17 34l1.6 8h10.8l1.6-8M24 18.5V24l3.5 2.5" />
    </>
  ),
  jewelry: (
    <>
      <path d="M15 11h18l8 9.5-17 18.5L7 20.5z" />
      <path d="M7 20.5h34M19.5 11 24 20.5 28.5 11M24 20.5V39" />
    </>
  ),
  bag: (
    <>
      <path d="M10 17h28l-2.2 24H12.2z" />
      <path d="M18 17v-3a6 6 0 0 1 12 0v3" />
    </>
  ),
  kitchen: (
    <>
      <path d="M8 21h32v11a9 9 0 0 1-9 9H17a9 9 0 0 1-9-9z" />
      <path d="M5 21h38M20.5 15.5h7M24 15.5V21M8 26H4M44 26h-4" />
    </>
  ),
  mug: (
    <>
      <path d="M9 15h23v17a9 9 0 0 1-9 9h-5a9 9 0 0 1-9-9z" />
      <path d="M32 19h3.5a5.5 5.5 0 0 1 0 11H32M16 5.5c-2 2.2 2 3.4 0 5.6M24 5.5c-2 2.2 2 3.4 0 5.6" />
    </>
  ),
  food: (
    <>
      <rect x="13" y="7" width="22" height="7" rx="2.5" />
      <path d="M12 14h24v21a7 7 0 0 1-7 7H19a7 7 0 0 1-7-7z" />
      <rect x="16.5" y="23" width="15" height="9" rx="1.5" />
    </>
  ),
  candle: (
    <>
      <rect x="15" y="21" width="18" height="21" rx="2.5" />
      <path d="M24 21v-5" />
      <path d="M24 5.5c3.4 3.2 3.6 6.8 0 9.5-3.6-2.7-3.4-6.3 0-9.5z" fill="currentColor" />
    </>
  ),
  decor: (
    <>
      <rect x="7" y="9" width="34" height="30" rx="2.5" />
      <path d="m11.5 34.5 9.5-10.5 6.5 6.5 4-4 5.5 8" />
      <circle cx="31.5" cy="17.5" r="3" />
    </>
  ),
  cozy: (
    <>
      <path d="M7 13c6.5 2.4 27.5 2.4 34 0-2.4 7-2.4 15 0 22-6.5-2.4-27.5-2.4-34 0 2.4-7 2.4-15 0-22z" />
      <path d="M13 19.5c7 1.4 15 1.4 22 0M13 28.5c7-1.4 15-1.4 22 0" strokeDasharray="2.5 3" />
    </>
  ),
  plant: (
    <>
      <path d="M14.5 28h19l-3 14h-13z" />
      <path d="M24 28V15" />
      <path d="M24 20c-6.4 0-10-4-10-10 6.4 0 10 4 10 10zM24 17.5c5.4 0 8.6-3.4 8.6-8.6-5.4 0-8.6 3.4-8.6 8.6z" />
    </>
  ),
  light: (
    <>
      <path d="M15 7h18l5.5 16h-29z" />
      <path d="M24 23v14M16 41h16M30 23v4" />
    </>
  ),
  art: (
    <>
      <path d="M24 6C13 6 6 13.2 6 22.4 6 31.6 13 38 20.4 38c3.1 0 3.4-2.8 2.3-5-1.4-2.8.6-5.2 3.8-5.2h5C37.3 27.8 42 24 42 17.7 42 10.8 34 6 24 6z" />
      <circle cx="15.5" cy="19" r="2.4" fill="currentColor" />
      <circle cx="21.5" cy="13" r="2.4" fill="currentColor" />
      <circle cx="30" cy="13.4" r="2.4" fill="currentColor" />
      <circle cx="34.5" cy="20.5" r="2.4" fill="currentColor" />
    </>
  ),
  craft: (
    <>
      <circle cx="21" cy="27" r="13.5" />
      <path d="M10 20.5c6.5 2.2 14.5 8.4 18.6 17.6M8.2 29c6.5 0 13.6 4 17.6 11M15.8 14.6c5.2 4.4 10 11.6 12.2 20.6M31.5 13.5 43 6.5" />
    </>
  ),
  stationery: (
    <>
      <rect x="7" y="7" width="23" height="34" rx="2.5" />
      <path d="M12.5 15.5H25M12.5 21.5H25M12.5 27.5h8" />
      <path d="m37.2 9.5 4.3 4.3L29.4 36.4l-5.4 2 1.1-5.6z" />
    </>
  ),
  tool: (
    <path d="M31.5 6.5a9 9 0 0 0-8.3 12.3L7.8 34.2a3.8 3.8 0 1 0 5.4 5.4l15.4-15.4a9 9 0 0 0 12.3-8.3L35.2 21l-6.1-1.1L28 13.8z" />
  ),
  gear: (
    <>
      <path d="M13 17.5a11 11 0 0 1 22 0V39a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4z" />
      <path d="M19.5 8.5a4.5 4.5 0 0 1 9 0M17.5 30h13v8h-13zM13 23h22" />
    </>
  ),
  care: (
    <>
      <rect x="14" y="20" width="20" height="23" rx="4.5" />
      <path d="M19.5 20v-5.5h9V20M24 14.5V8.5h9M33 8.5v3" />
      <path d="M19 29h10M19 34h7" />
    </>
  ),
  ball: (
    <>
      <circle cx="24" cy="24" r="17" />
      <path d="M7 24h34M24 7c-6.5 5.4-6.5 28.6 0 34M24 7c6.5 5.4 6.5 28.6 0 34" />
    </>
  ),
  music: (
    <>
      <path d="M18 35V12.5l19-4.2v22" />
      <path d="M18 19l19-4.2" />
      <circle cx="13.5" cy="35" r="4.5" fill="currentColor" />
      <circle cx="32.5" cy="30.4" r="4.5" fill="currentColor" />
    </>
  ),
  pet: (
    <path d="M11.5 19.5a4.6 4.6 0 1 1 5.4-5.9h14.2a4.6 4.6 0 1 1 5.4 5.9 4.6 4.6 0 1 1-5.4 5.9H16.9a4.6 4.6 0 1 1-5.4-5.9z" transform="rotate(-30 24 19.5) translate(0 4)" />
  ),
  car: (
    <>
      <path d="M6 31v-6.5l5.5-9h25l5.5 9V31z" />
      <path d="M12.5 24.5h23M24 15.5v9" />
      <circle cx="14" cy="32" r="4.2" fill="currentColor" />
      <circle cx="34" cy="32" r="4.2" fill="currentColor" />
    </>
  ),
};

/** More specific drawings for single gifts, on the same 48×48 grid (see `Gift.art`). */
const EXTRA_ART: Record<Exclude<GiftArt, GiftKind>, ReactNode> = {
  monitor: (
    <>
      <rect x="5" y="8" width="38" height="25" rx="3" />
      <path d="M24 33v6.5M15 41.5h18M10 28h28" />
    </>
  ),
  deskmat: (
    <>
      <rect x="3.5" y="14" width="41" height="21" rx="4" />
      <rect x="8" y="19" width="19" height="11" rx="2" />
      <path d="M11.5 22.5h1.5M15.5 22.5h1.5M19.5 22.5h1.5M11.5 26.5h12" />
      <rect x="32" y="18.5" width="7.5" height="12" rx="3.75" />
      <path d="M35.75 18.5v4.5" />
    </>
  ),
  tent: (
    <>
      <path d="M24 9 6 40h36z" />
      <path d="M17.5 40 24 28.5 30.5 40M3 40h42M24 9l-2.5-4M24 9l2.5-4" />
    </>
  ),
  poles: (
    <>
      <rect x="13.5" y="5" width="6.5" height="11" rx="3" />
      <rect x="28" y="5" width="6.5" height="11" rx="3" />
      <path d="M16.75 16v27M31.25 16v27M12.5 37h8.5M27 37h8.5" />
    </>
  ),
  headlamp: (
    <>
      <path d="M16 30c-6.5-.6-10.5-2.2-10.5-4.5 0-3.6 8.3-6.5 18.5-6.5s18.5 2.9 18.5 6.5c0 2.3-4 3.9-10.5 4.5" />
      <rect x="16.5" y="23" width="15" height="13" rx="4" />
      <circle cx="24" cy="29.5" r="3.2" />
      <path d="M24 13.5V8M15.5 15l-3-4M32.5 15l3-4" />
    </>
  ),
  turntable: (
    <>
      <rect x="4" y="9" width="40" height="30" rx="3" />
      <circle cx="20" cy="24" r="10" />
      <circle cx="20" cy="24" r="2" fill="currentColor" />
      <circle cx="37" cy="14" r="2" />
      <path d="M37 16v11l-5.5 5" />
    </>
  ),
  ukulele: (
    <>
      <path d="M24 19c-4.2 0-6.8 2.5-6.8 5.8 0 1.6.7 2.8 1.6 3.8-3.4 1.4-5.8 4.3-5.8 7.8 0 4.3 4.9 6.9 11 6.9s11-2.6 11-6.9c0-3.5-2.4-6.4-5.8-7.8.9-1 1.6-2.2 1.6-3.8 0-3.3-2.6-5.8-6.8-5.8z" />
      <path d="M22 19V8.5h4V19M21 4.5h6v4h-6zM20.5 39.5h7" />
      <circle cx="24" cy="33.5" r="2.6" />
    </>
  ),
  microphone: (
    <>
      <rect x="17" y="4" width="14" height="22" rx="7" />
      <path d="M17 12.5h14M17 17.5h14M11.5 19a12.5 12.5 0 0 0 25 0M24 31.5V38M16 42.5h16" />
    </>
  ),
  poster: (
    <>
      <rect x="9" y="4.5" width="30" height="39" rx="2" />
      <path d="M14 10.5h20M14 17h5v5h-5zM21.5 17h5v5h-5zM29 17h5v5h-5zM14 25h5v5h-5zM21.5 25h5v5h-5zM29 25h5v5h-5zM14 33h5v5h-5zM29 33h5v5h-5z" />
      <path d="M21.5 33h5v5h-5z" fill="currentColor" />
    </>
  ),
  bookends: (
    <>
      <path d="M4 41.5h40M7 41.5V18h5v23.5M41 41.5V18h-5v23.5" />
      <path d="M14.5 41.5V21h5.5v20.5M20 41.5V24.5h5v17M27 41.5l3.6-17.4 5 1" />
    </>
  ),
  plates: (
    <>
      <path d="M11 11h26c0 7-5.8 12.5-13 12.5S11 18 11 11z" />
      <path d="M4.5 29h39M7 34h34M9.5 39h29" />
    </>
  ),
  labelmaker: (
    <>
      <rect x="8" y="13" width="23" height="30" rx="5" />
      <rect x="12.5" y="17.5" width="14" height="7.5" rx="1.5" />
      <path d="M13.5 31h2M18.5 31h2M23.5 31h2M13.5 36h2M18.5 36h2M23.5 36h2M31 16h12v8H31M34.5 20h5" />
    </>
  ),
  board: (
    <>
      <rect x="3.5" y="15" width="33" height="20" rx="4" />
      <path d="M36.5 21.5h4.5a3.5 3.5 0 0 1 0 7h-4.5M9 30.5l8.5-9.5 4 9.5z" />
      <circle cx="27" cy="23.5" r="2.2" />
      <circle cx="31.2" cy="23.5" r="2.2" />
      <circle cx="29.1" cy="27.3" r="2.2" />
    </>
  ),
};

const ART: Record<GiftArt, ReactNode> = { ...KIND_ART, ...EXTRA_ART };

/** The drawing for a gift: its own `art` if it has one, otherwise its kind's. */
export function artFor(gift: Pick<Gift, "kind" | "art">): GiftArt {
  return gift.art ?? gift.kind;
}

/** Line drawing for a gift, without its group (for SVGs that set their own stroke). */
export function artDrawing(art: GiftArt): ReactNode {
  return ART[art];
}

/** Group to place inside another SVG (e.g. the gift box). */
export function ArtGroup({ art, strokeWidth = 2.4 }: { art: GiftArt; strokeWidth?: number }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {ART[art]}
    </g>
  );
}
