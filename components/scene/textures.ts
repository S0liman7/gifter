import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { CanvasTexture, LinearFilter, RepeatWrapping, SRGBColorSpace, type Texture } from "three";
import { MOTIFS } from "@/components/art/motifs";
import type { PaperSpec, TagSpec } from "@/lib/box3d";
import { wrapColors } from "@/lib/look";
import { sceneLight } from "./light";

/**
 * Textures for the 3D box, drawn with the 2D canvas API:
 * - the wrapping paper reuses the site's own motif drawings (components/art/motifs.tsx)
 * - the tag text is drawn by the browser's text engine, so Arabic letters join and run right to left
 * Every function returns a new texture; whoever creates one disposes of it.
 */

const PAPER_SIZE = 512;

/** The look's darkest box color with some transparency: lines and shadows are never plain black. */
function shade(alpha: number): string {
  const dark = wrapColors().dark.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(dark.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},${alpha})`;
}

/* ------------------------------ motif drawing ------------------------------ */

type Paint = { fill: string | null; stroke: string | null };

function resolve(value: unknown, inherited: string | null, current: string): string | null {
  if (value === undefined) return inherited;
  if (value === "none") return null;
  if (value === "currentColor") return current;
  return typeof value === "string" ? value : inherited;
}

/** Draws a motif (JSX made of g, path, circle and ellipse) on a 24 x 24 grid. */
function drawMotifNode(ctx: CanvasRenderingContext2D, node: ReactNode, paint: Paint, current: string) {
  Children.forEach(node, (child) => {
    if (!isValidElement(child)) return;
    const props = child.props as Record<string, unknown> & { children?: ReactNode };
    if (child.type === Fragment) {
      drawMotifNode(ctx, props.children, paint, current);
      return;
    }
    const next: Paint = {
      fill: resolve(props.fill, paint.fill, current),
      stroke: resolve(props.stroke, paint.stroke, current),
    };
    let path: Path2D | null = null;
    switch (child.type) {
      case "g":
        drawMotifNode(ctx, props.children, next, current);
        return;
      case "path":
        path = new Path2D(String(props.d));
        break;
      case "circle":
        path = new Path2D();
        path.arc(Number(props.cx), Number(props.cy), Number(props.r), 0, Math.PI * 2);
        break;
      case "ellipse":
        path = new Path2D();
        path.ellipse(Number(props.cx), Number(props.cy), Number(props.rx), Number(props.ry), 0, 0, Math.PI * 2);
        break;
      default:
        return;
    }
    if (next.fill) {
      ctx.fillStyle = next.fill;
      ctx.fill(path);
    }
    if (next.stroke) {
      ctx.strokeStyle = next.stroke;
      ctx.stroke(path);
    }
  });
}

/** Small deterministic random numbers, so the paper looks the same every time. */
function random(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function seedOf(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return hash >>> 0;
}

function canvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const element = document.createElement("canvas");
  element.width = width;
  element.height = height;
  const ctx = element.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not available");
  return [element, ctx];
}

function finish(texture: CanvasTexture, color: boolean, anisotropy: number): CanvasTexture {
  if (color) texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * One seamless tile of wrapping paper: the paper color, a little paper grain, and the
 * interest motifs in a staggered 2 x 2 grid. The box geometry decides how big a tile is.
 */
export function createPaperTexture(paper: PaperSpec, anisotropy = 4): CanvasTexture {
  const [element, ctx] = canvas(PAPER_SIZE, PAPER_SIZE);
  const rand = random(seedOf(paper.key));
  ctx.fillStyle = paper.color;
  ctx.fillRect(0, 0, PAPER_SIZE, PAPER_SIZE);

  // Paper grain: faint light and dark flecks.
  const dark = shade(0.045);
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.05)" : dark;
    ctx.fillRect(rand() * PAPER_SIZE, rand() * PAPER_SIZE, 1 + rand() * 2, 1 + rand() * 2);
  }

  const cell = PAPER_SIZE / 2;
  const motifSize = cell * 0.5;
  const spots = [
    { x: 0.25, y: 0.25 },
    { x: 0.75, y: 0.25 },
    { x: 0.5, y: 0.75 },
    { x: 1, y: 0.75 },
  ];
  const plain = paper.motifs.length === 1 && paper.motifs[0] === "plain";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  spots.forEach((spot, index) => {
    const motif = paper.motifs[index % paper.motifs.length] ?? "plain";
    for (const dx of [-1, 0, 1]) {
      for (const dy of [-1, 0, 1]) {
        const x = (spot.x + dx) * PAPER_SIZE;
        const y = (spot.y + dy) * PAPER_SIZE;
        if (x < -cell || x > PAPER_SIZE + cell || y < -cell || y > PAPER_SIZE + cell) continue;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.17);
        const scale = (plain ? motifSize * 0.9 : motifSize) / 24;
        ctx.scale(scale, scale);
        ctx.translate(-12, -12);
        ctx.globalAlpha = plain ? 0.9 : 0.88;
        ctx.lineWidth = 1.9;
        drawMotifNode(ctx, MOTIFS[motif], { fill: null, stroke: paper.motif }, paper.motif);
        ctx.restore();
      }
    }
  });
  return finish(new CanvasTexture(element), true, anisotropy);
}

/** Fine paper relief used as a bump map, so the paper catches the light like real paper. */
export function createGrainTexture(): CanvasTexture {
  const size = 256;
  const [element, ctx] = canvas(size, size);
  const rand = random(7);
  ctx.fillStyle = "rgb(128,128,128)";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 9000; i++) {
    const shade = Math.round(100 + rand() * 56);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 1.5, 1 + rand() * 1.5);
  }
  return finish(new CanvasTexture(element), false, 1);
}

/* ----------------------------------- tag ----------------------------------- */

export const TAG_ASPECT = 0.56;
const TAG_W = 512;
const TAG_H = Math.round(TAG_W * TAG_ASPECT);
const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

function fontStack(): string {
  const root = getComputedStyle(document.documentElement);
  const display = root.getPropertyValue("--font-face-display").trim();
  const body = getComputedStyle(document.body).fontFamily;
  // Latin fonts first, then system fonts that carry Arabic and other scripts.
  return [display, body, "'Segoe UI'", "Tahoma", "'Noto Sans Arabic'", "'Geeza Pro'", "system-ui", "sans-serif"]
    .filter(Boolean)
    .join(", ");
}

function tagOutline(ctx: CanvasRenderingContext2D, inset: number) {
  const r = 46;
  const x = inset;
  const y = inset;
  const w = TAG_W - inset * 2;
  const h = TAG_H - inset * 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Draws the tag (front with text, or the plain back) into a canvas. */
export function drawTag(element: HTMLCanvasElement, tag: TagSpec, withText: boolean) {
  const ctx = element.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, TAG_W, TAG_H);

  tagOutline(ctx, 10);
  ctx.fillStyle = tag.color;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = shade(0.28);
  ctx.stroke();

  // Reinforcement ring and the punched hole the string goes through.
  const hole = { x: TAG_W / 2, y: 52 };
  ctx.beginPath();
  ctx.arc(hole.x, hole.y, 24, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = shade(0.25);
  ctx.stroke();
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(hole.x, hole.y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (!withText) return;
  const text = tag.text;
  // Like dir="auto": the first strong letter sets the direction, so "For سارة" stays
  // "For" then the name, and a fully Arabic tag reads right to left.
  const firstStrong = text.match(/[A-Za-z\u00C0-\u024F\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/)?.[0] ?? "";
  ctx.direction = RTL.test(firstStrong) ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = tag.textColor;
  const family = fontStack();
  const maxWidth = TAG_W - 90;
  let size = 86;
  ctx.font = `400 ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 34) {
    size -= 4;
    ctx.font = `400 ${size}px ${family}`;
  }
  let shown = text;
  if (ctx.measureText(shown).width > maxWidth) {
    while (shown.length > 1 && ctx.measureText(`${shown}…`).width > maxWidth) shown = shown.slice(0, -1);
    shown = `${shown.trimEnd()}…`;
  }
  ctx.fillText(shown, TAG_W / 2, TAG_H / 2 + 26, maxWidth);
}

export function createTagCanvas(): HTMLCanvasElement {
  return canvas(TAG_W, TAG_H)[0];
}

export function tagTexture(element: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(element);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.anisotropy = 4;
  return texture;
}

/* ------------------------------ glow and shadow ----------------------------- */

function radial(stops: Array<[number, string]>, size = 128): CanvasTexture {
  const [element, ctx] = canvas(size, size);
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [offset, value] of stops) gradient.addColorStop(offset, value);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new CanvasTexture(element);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Light spilling out of the box when the lid lifts. */
export function createGlowTexture(): Texture {
  const [center, middle, edge] = sceneLight().glow;
  return radial([
    [0, center],
    [0.35, middle],
    [1, edge],
  ]);
}

/** Soft contact shadow under the box. */
export function createShadowTexture(): Texture {
  return radial([
    [0, shade(0.55)],
    [0.45, shade(0.28)],
    [1, shade(0)],
  ]);
}
