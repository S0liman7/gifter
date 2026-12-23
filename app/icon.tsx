import { siteConfig } from "@/config/site";

export const contentType = "image/svg+xml";

/** The browser-tab icon: the wrapped-box mark in the colors chosen in config/site.ts. */
export default function Icon() {
  const { paper, foil } = siteConfig.colors;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="6" fill="${paper}"/>
  <rect x="6.5" y="15.5" width="19" height="11.5" rx="1" fill="${foil}"/>
  <rect x="5" y="10.8" width="22" height="5.6" rx="1" fill="${foil}"/>
  <path d="M6.5 16.4h19M16 10.8V27" stroke="${paper}" stroke-width="2"/>
  <path d="M16 10.6C14.3 6.4 8.6 4.2 8.6 7.4c0 2.4 4 3.2 7.4 3.2zM16 10.6c1.7-4.2 7.4-6.4 7.4-3.2 0 2.4-4 3.2-7.4 3.2z" fill="none" stroke="${foil}" stroke-width="2.2" stroke-linejoin="round"/>
</svg>`;
  return new Response(svg, { headers: { "Content-Type": contentType } });
}
