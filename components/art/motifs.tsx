import type { ReactNode } from "react";
import type { Interest } from "@/lib/types";

/**
 * Small interest motifs drawn on a 24×24 grid. They tile the wrapping paper and
 * double as icons on the interest cards. Stroke shapes use `currentColor`.
 */
export const MOTIFS: Record<Interest | "plain", ReactNode> = {
  plain: <circle cx="12" cy="12" r="3.4" fill="currentColor" stroke="none" />,
  gaming: (
    <>
      <path d="M7 8h10c3 0 4.5 2.4 5 6l.4 2.4c.3 2-1.8 3.2-3.3 1.8L17 16H7l-2.1 2.2c-1.5 1.4-3.6.2-3.3-1.8L2 14c.5-3.6 2-6 5-6z" />
      <path d="M7 10.5v4M5 12.5h4" />
      <circle cx="16" cy="11.5" r="0.9" fill="currentColor" />
      <circle cx="18.2" cy="13.6" r="0.9" fill="currentColor" />
    </>
  ),
  animals: (
    <g fill="currentColor" stroke="none">
      <ellipse cx="12" cy="15.5" rx="4.6" ry="3.9" />
      <circle cx="6.2" cy="10" r="1.9" />
      <circle cx="9.8" cy="6.6" r="1.9" />
      <circle cx="14.2" cy="6.6" r="1.9" />
      <circle cx="17.8" cy="10" r="1.9" />
    </g>
  ),
  sports: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c-3.2 3.2-3.2 13.8 0 17M12 3.5c3.2 3.2 3.2 13.8 0 17" />
    </>
  ),
  music: (
    <>
      <path d="M9 17.5V6.2l9.5-2.2v11.5" />
      <circle cx="6.8" cy="17.6" r="2.3" fill="currentColor" />
      <circle cx="16.3" cy="15.6" r="2.3" fill="currentColor" />
    </>
  ),
  reading: <path d="M3 6.3c3-1.2 6-1 9 1v12c-3-1.9-6-2.1-9-1zM21 6.3c-3-1.2-6-1-9 1v12c3-1.9 6-2.1 9-1z" />,
  cooking: (
    <>
      <path d="M12 13.5V22" />
      <path d="M12 13.5c-3.6 0-5.8-3.6-5.8-6.8C6.2 4 8.8 2.5 12 2.5S17.8 4 17.8 6.7c0 3.2-2.2 6.8-5.8 6.8z" />
      <path d="M12 2.5v11M9 3.2c-.9 3.4 0 7.2 3 10.3M15 3.2c.9 3.4 0 7.2-3 10.3" />
    </>
  ),
  tech: <path d="M13.5 2.5 5 13.5h6.2l-1 8 8.3-11.2h-6.1z" strokeLinejoin="round" />,
  fashion: (
    <>
      <path d="M12 7.6V7c0-1 2.2-1.4 2.2-3A2.2 2.2 0 0 0 10 4" />
      <path d="M12 7.6 3.2 14.4c-.9.7-.4 2.1.7 2.1h16.2c1.1 0 1.6-1.4.7-2.1z" />
    </>
  ),
  beauty: (
    <>
      <path d="M11 3c.8 4.6 2.6 6.4 7.2 7.2-4.6.8-6.4 2.6-7.2 7.2-.8-4.6-2.6-6.4-7.2-7.2C8.4 9.4 10.2 7.6 11 3z" fill="currentColor" stroke="none" />
      <path d="M18.5 15.5c.3 1.7 1 2.4 2.7 2.7-1.7.3-2.4 1-2.7 2.7-.3-1.7-1-2.4-2.7-2.7 1.7-.3 2.4-1 2.7-2.7z" fill="currentColor" stroke="none" />
    </>
  ),
  art: (
    <>
      <path d="m19.5 2.8 2 2-9 9-2-2z" />
      <path d="M9.4 12.6c-2.8-.2-4.9 1.6-5 4.3-.1 1.6-.8 2.6-2 3 2.8 1.8 7.4 1.2 8.4-1.6.7-2-.2-4-1.4-5.7z" />
    </>
  ),
  travel: (
    <>
      <path d="M21.5 2.5 2.5 10l7.2 3.2 3.3 7.3z" strokeLinejoin="round" />
      <path d="m9.7 13.2 11.8-10.7" />
    </>
  ),
  home: (
    <>
      <path d="M3.5 11 12 3.8l8.5 7.2v9.5h-17z" strokeLinejoin="round" />
      <path d="M10 20.5v-5.6h4v5.6" />
    </>
  ),
  outdoors: (
    <>
      <path d="m12 2.8 6 8h-3.2l4.2 6H5l4.2-6H6z" strokeLinejoin="round" />
      <path d="M12 16.8v4.4" />
    </>
  ),
  cars: (
    <>
      <path d="M2.8 16v-3.4l2.8-5h12.8l2.8 5V16z" strokeLinejoin="round" />
      <path d="M6.5 12.4h11" />
      <circle cx="7.2" cy="16.6" r="2" fill="currentColor" />
      <circle cx="16.8" cy="16.6" r="2" fill="currentColor" />
    </>
  ),
};

/** A motif as a standalone icon (decorative; pair it with visible text). */
export function MotifIcon({ name, className }: { name: Interest | "plain"; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {MOTIFS[name]}
    </svg>
  );
}
