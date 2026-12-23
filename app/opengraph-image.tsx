import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { Fragment, isValidElement, type ReactNode } from "react";
import { MOTIFS } from "@/components/art/motifs";
import { LOOKS, siteConfig } from "@/config/site";
import { t } from "@/content/strings";
import { INTERESTS } from "@/lib/types";

export const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

/** The image renderer can't draw fragments inside an <svg>, so a motif is passed as its shapes. */
function shapes(node: ReactNode): ReactNode {
  return isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment ? node.props.children : node;
}

/** Motifs in shifted rows over the whole picture, like the paper at the top of the home page. */
const PATTERN = Array.from({ length: 9 }, (_, row) =>
  Array.from({ length: 13 }, (_, column) => ({
    motif: INTERESTS[(column + row * 5) % INTERESTS.length]!,
    x: column * 98 + (row % 2 ? 0 : 49) - 20,
    y: row * 76 - 12,
    turn: ((column * 37 + row * 53) % 5) * 9 - 18,
  })),
).flat();

const DOTS = [
  [96, 172],
  [128, 200],
  [100, 232],
  [192, 178],
  [224, 206],
  [194, 238],
] as const;

/** Social preview: the wrapped box on a sheet of the site's paper, drawn from the config colors. */
export default async function OpengraphImage() {
  const [display, body] = await Promise.all([font("YesevaOne-Regular.ttf"), font("Jost-Medium.ttf")]);
  const c = siteConfig.colors;
  const w = LOOKS[siteConfig.look].wrap;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: c.paper,
          padding: "64px 84px",
          fontFamily: "Jost",
        }}
      >
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>
          <g fill="none" stroke={c.paperMotif} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: c.paperMotif }}>
            {PATTERN.map(({ motif, x, y, turn }, index) => (
              <g key={index} transform={`translate(${x} ${y}) rotate(${turn} 20 20) scale(1.7)`}>
                {shapes(MOTIFS[motif])}
              </g>
            ))}
          </g>
        </svg>
        <div style={{ display: "flex", flexDirection: "column", width: 620 }}>
          <div style={{ display: "flex", fontFamily: "Yeseva One", fontSize: 44, color: c.foil }}>{siteConfig.name}</div>
          <div style={{ display: "flex", marginTop: 26, fontFamily: "Yeseva One", fontSize: 88, lineHeight: 1.03, color: c.foil }}>
            {t.home.title}
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 32, lineHeight: 1.3, color: c.onPaper }}>{siteConfig.tagline}</div>
        </div>
        <svg width="430" height="430" viewBox="46 26 238 238">
          <rect x="72" y="140" width="176" height="122" rx="4" fill={w.pale} />
          {DOTS.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill={w.vivid} />
          ))}
          <rect x="72" y="140" width="176" height="10" fill={w.dark} opacity="0.16" />
          <rect x="146" y="140" width="28" height="122" fill={w.vivid} />
          <rect x="62" y="104" width="196" height="40" rx="4" fill={w.pale} />
          <rect x="146" y="104" width="28" height="40" fill={w.vivid} />
          <path d="M160 104 C146 62 88 44 86 78 C85 102 126 106 160 104 Z" fill={w.vivid} />
          <path d="M160 104 C174 62 232 44 234 78 C235 102 194 106 160 104 Z" fill={w.vivid} />
          <path d="M146 100 C134 80 108 68 104 80 C102 92 124 98 146 100 Z" fill={w.dark} opacity="0.28" />
          <path d="M174 100 C186 80 212 68 216 80 C218 92 196 98 174 100 Z" fill={w.dark} opacity="0.28" />
          <rect x="147" y="86" width="26" height="24" rx="7" fill={w.vivid} />
          <rect x="147" y="86" width="26" height="24" rx="7" fill={w.dark} opacity="0.14" />
        </svg>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Yeseva One", data: display, weight: 400, style: "normal" },
        { name: "Jost", data: body, weight: 500, style: "normal" },
      ],
    },
  );
}
