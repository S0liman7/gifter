"use client";

import { AnimatePresence, m, useAnimation, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef } from "react";
import { BOX_SCALE, boxColors, describeBox, TAG_MAX_LENGTH, type BoxLook } from "@/lib/box";
import { cssColor, cssWrap } from "@/lib/look";
import { sprigOn } from "@/lib/theme";
import type { GiftArt, Interest } from "@/lib/types";
import { useLook } from "@/lib/useLook";
import { ArtGroup } from "../art/kinds";
import { MOTIFS } from "../art/motifs";
import { Bow, ribbonEdge } from "./Bow";

/** Shading on the box is always dark; the outline follows the page, so dark paper shows on a dark page. */
const SHADE = cssWrap("dark");
/** Scraps of paper hidden under the closed lid; they jump out when it is lifted (motion.css). */
const SCRAPS = [
  { x: 206, y: 122, color: "deep" },
  { x: 222, y: 118, color: "mid" },
  { x: 236, y: 124, color: "vivid" },
] as const;

const OUTLINE = { fill: "none", stroke: cssColor("ink"), strokeOpacity: 0.2, strokeWidth: 2 };

/* Geometry, in a 320 x 300 drawing space */
const BODY = { x: 72, y: 140, w: 176, h: 122 };
const LID = { x: 62, y: 108, w: 196, h: 38 };
const BAND = { x: 148, w: 24 };
const KNOT = { x: 160, y: 108 };
const ORIGIN = "160px 264px";

type Props = {
  look: BoxLook;
  /** "open" plays the opening once and shows `items` coming out. */
  mode?: "wrap" | "open";
  /** Up to three gift drawings that pop out when the box opens. */
  items?: GiftArt[];
  className?: string;
  /** Called when the opening animation has finished. */
  onOpened?: () => void;
};

export function GiftBox({ look, mode = "wrap", items = [], className, onOpened }: Props) {
  const uid = useId().replace(/:/g, "");
  const reduceMotion = useReducedMotion();
  const lookName = useLook();
  const hop = useAnimation();
  const signature = `${look.interests.join(",")}|${look.occasion ?? ""}|${look.budget ?? ""}|${look.tag}|${look.dressed ?? ""}`;
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    void hop.start({ y: [0, -10, 0], transition: { duration: 0.28, ease: "easeOut" } });
  }, [signature, hop]);

  const open = mode === "open";

  useEffect(() => {
    if (!open || !onOpened) return;
    const timer = setTimeout(onOpened, reduceMotion ? 0 : 1100);
    return () => clearTimeout(timer);
  }, [open, onOpened, reduceMotion]);

  const colors = boxColors(look);
  const paperColor = cssWrap(colors.paper);
  const motifColor = cssWrap(colors.motif);
  const band = colors.ribbon ? { fill: cssWrap(colors.ribbon), ...ribbonEdge(colors.ribbon) } : null;
  const patternKey = look.interests.join("-") || "plain";
  const scale = BOX_SCALE[look.budget ?? "none"];

  const lidTransition = { type: "spring" as const, stiffness: 140, damping: 16, delay: 0.25 };

  const body = (
    <g>
      <PaperShape
        id={`${uid}-body`}
        rect={BODY}
        patternKey={patternKey}
        interests={look.interests}
        paper={paperColor}
        motif={motifColor}
      />
      <rect x={BODY.x + BODY.w - 22} y={BODY.y} width="22" height={BODY.h} fill={SHADE} opacity="0.08" />
      <rect x={BODY.x} y={BODY.y} width={BODY.w} height="12" fill={SHADE} opacity={open ? 0.24 : 0.14} />
      {band ? <rect x={BAND.x} y={BODY.y} width={BAND.w} height={BODY.h} {...band} /> : null}
      <rect x={BODY.x} y={BODY.y} width={BODY.w} height={BODY.h} rx="8" {...OUTLINE} />
      {/* The tag hangs from the body, so it stays when the lid comes off. */}
      <GiftTag text={look.tag} fill={cssWrap(colors.tag)} hole={paperColor} />
    </g>
  );

  const lid = (
    <m.g
      initial={open ? { x: 0, y: 0, rotate: 0 } : false}
      animate={open ? { x: -56, y: -74, rotate: -14 } : { x: 0, y: 0, rotate: 0 }}
      transition={open ? lidTransition : { duration: 0.25 }}
      style={{ originX: 0.5, originY: 1 }}
    >
      <PaperShape
        id={`${uid}-lid`}
        rect={LID}
        patternKey={patternKey}
        interests={look.interests}
        paper={paperColor}
        motif={motifColor}
      />
      <rect x={LID.x} y={LID.y + LID.h - 7} width={LID.w} height="7" fill={SHADE} opacity="0.14" />
      {band ? (
        <>
          <rect x={BAND.x} y={LID.y} width={BAND.w} height={LID.h} {...band} />
          <rect x={LID.x} y={LID.y + 12} width={LID.w} height="14" {...band} />
        </>
      ) : null}
      <rect x={LID.x} y={LID.y} width={LID.w} height={LID.h} rx="8" {...OUTLINE} />
      <AnimatePresence initial={false}>
        {colors.ribbon ? (
          <m.g
            key={`${colors.bow}-${colors.ribbon}`}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.25 }}
            style={{ originX: 0.5, originY: 0.5 }}
          >
            <g transform={`translate(${KNOT.x} ${KNOT.y})`}>
              <Bow bow={colors.bow} ribbon={colors.ribbon} sprig={sprigOn(colors.paper, colors.ribbon)} />
            </g>
          </m.g>
        ) : null}
      </AnimatePresence>
    </m.g>
  );

  const spots = [
    { x: 104, y: 52 },
    { x: 160, y: 30 },
    { x: 216, y: 52 },
  ];
  const gifts = items.slice(0, 3).map((kind, index) => {
    const spot = spots[index]!;
    return (
      <m.g
        key={`${kind}-${index}`}
        initial={{ x: 160 - 26, y: 190, scale: 0.4, opacity: 0 }}
        animate={{ x: spot.x - 26, y: spot.y, scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 160, damping: 15, delay: 0.55 + index * 0.12 }}
      >
        <circle cx="26" cy="26" r="30" fill={cssColor("surface")} stroke={cssColor("line")} strokeWidth="2" />
        <g transform="translate(4 4) scale(0.92)" style={{ color: cssColor("ink") }}>
          <ArtGroup art={kind} />
        </g>
      </m.g>
    );
  });

  return (
    <svg
      // Wrapped: crop to the box. Open: leave room for the lid and the gifts coming out.
      viewBox={open ? "-10 -14 334 292" : "48 44 276 236"}
      role="img"
      aria-label={describeBox(look, lookName)}
      className={className}
      style={{ overflow: "visible" }}
    >
      <ellipse cx="160" cy="268" rx={96 * scale} ry="8" fill={SHADE} opacity="0.12" />

      <m.g animate={hop}>
        <g
          style={{
            transform: `scale(${scale})`,
            transformOrigin: ORIGIN,
            transformBox: "view-box",
            transition: "transform 300ms cubic-bezier(.2,.7,.3,1)",
          }}
        >
          {open ? (
            // Lid lifted off behind, then the gifts, then the box front: the gifts rise out of it.
            <>
              {lid}
              {gifts}
              {body}
            </>
          ) : (
            <>
              {/* Behind the lid: the opening of the box and the scraps, seen only when the lid is up. */}
              <g className="box-inside">
                <rect x={BODY.x + 4} y={BODY.y - 7} width={BODY.w - 8} height="12" rx="3" fill={SHADE} opacity="0.55" />
                {SCRAPS.map(({ x, y, color }) => (
                  <rect key={x} className="box-scrap" x={x} y={y} width="9" height="6" rx="1" fill={cssWrap(color)} />
                ))}
              </g>
              {body}
              <g className="box-lid">{lid}</g>
            </>
          )}
        </g>
      </m.g>
    </svg>
  );
}

/** A rectangle wrapped in the current paper, cross-fading when the pattern changes. */
function PaperShape({
  id,
  rect,
  patternKey,
  interests,
  paper,
  motif,
}: {
  id: string;
  rect: { x: number; y: number; w: number; h: number };
  patternKey: string;
  interests: Interest[];
  paper: string;
  motif: string;
}) {
  const clipId = `${id}-clip`;
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx="8" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={rect.x}
          y={rect.y}
          width={rect.w}
          height={rect.h}
          style={{ fill: paper, transition: "fill 200ms ease" }}
        />
        <AnimatePresence initial={false}>
          <m.g
            key={patternKey}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <PaperPattern id={`${id}-${patternKey}`} interests={interests} color={motif} />
            <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} fill={`url(#${id}-${patternKey})`} />
          </m.g>
        </AnimatePresence>
      </g>
    </g>
  );
}

/** Up to three motifs in a zig-zag tile. */
function PaperPattern({ id, interests, color }: { id: string; interests: Interest[]; color: string }) {
  const first: Interest | "plain" = interests[0] ?? "plain";
  const slots: Array<Interest | "plain"> = [first, interests[1] ?? first, interests[2] ?? interests[1] ?? first];
  const positions = [
    { x: 6, y: 6 },
    { x: 36, y: 34 },
    { x: 66, y: 6 },
  ];
  const opacity = first === "plain" ? 1 : 0.85;
  return (
    <defs>
      <pattern id={id} width="90" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(-10)">
        {slots.map((motif, index) => (
          <g
            key={index}
            transform={`translate(${positions[index]!.x} ${positions[index]!.y}) scale(0.82)`}
            fill="none"
            stroke={color}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={opacity}
            style={{ color }}
          >
            {MOTIFS[motif]}
          </g>
        ))}
      </pattern>
    </defs>
  );
}

/** Luggage-style gift tag with the recipient's name. */
function GiftTag({ text, fill, hole }: { text: string; fill: string; hole: string }) {
  const shown = text.length > TAG_MAX_LENGTH ? `${text.slice(0, TAG_MAX_LENGTH - 1)}…` : text;
  const fontSize = shown.length <= 9 ? 15 : shown.length <= 12 ? 12.8 : shown.length <= 14 ? 11.2 : 10;
  return (
    <g>
      <path d="M172 158 C 188 146, 204 166, 223 172" fill="none" stroke={cssWrap("metal")} strokeWidth="2" strokeLinecap="round" />
      <g transform="translate(229 173) rotate(7)">
        <path
          d="M-4 -18 H86 Q91 -18 91 -13 V13 Q91 18 86 18 H-4 L-19 0 Z"
          fill={fill}
          stroke={SHADE}
          strokeOpacity="0.35"
          strokeWidth="1.5"
          style={{ transition: "fill 200ms ease" }}
        />
        <circle cx="-8" cy="0" r="3.2" fill={hole} stroke={SHADE} strokeOpacity="0.35" />
        <text
          x="42"
          y={fontSize * 0.36}
          textAnchor="middle"
          fill={SHADE}
          fontSize={fontSize}
          style={{ fontFamily: "var(--font-face-display), system-ui, sans-serif" }}
        >
          {shown}
        </text>
      </g>
    </g>
  );
}
