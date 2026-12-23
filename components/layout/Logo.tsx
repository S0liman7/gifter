/**
 * Small wrapped-box mark next to the site name. It uses the text color for the paper and
 * `ribbon` for the ribbon, so it works on wrapping-paper bands and on plain pages.
 */
export function LogoMark({ className = "size-8", ribbon = "var(--gifter-paper)" }: { className?: string; ribbon?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className={className}>
      <rect x="5" y="14.5" width="22" height="14.5" rx="1.5" fill="currentColor" />
      <rect x="3.5" y="9.5" width="25" height="6" rx="1.2" fill="currentColor" />
      <path d="M5 15.5h22" stroke={ribbon} strokeWidth="1.1" />
      <path d="M16 9.5V29" stroke={ribbon} strokeWidth="3.2" />
      <path
        d="M16 9.3C14 4.6 7.6 2.2 7.6 5.8c0 2.6 4.6 3.5 8.4 3.5zM16 9.3c2-4.7 8.4-7.1 8.4-3.5 0 2.6-4.6 3.5-8.4 3.5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
