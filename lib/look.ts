import { LOOKS, siteConfig, type ColorName, type LookName, type WrapColors, type WrapName } from "@/config/site";

/**
 * The look (set of colors) on screen, in this order:
 * 1. the one asked for in the address (?look=gold), kept for that browser tab only
 * 2. the one the visitor picked with the paper button in the header, kept in that browser
 * 3. `siteConfig.look`
 */

export const LOOK_NAMES = Object.keys(LOOKS) as LookName[];

/** sessionStorage: a look being previewed with ?look=… */
const PREVIEW_KEY = "gifter:paper-preview";
/** localStorage: "green:gold" = picked gold while the site wore green. Changing LOOK starts everyone fresh. */
const PICK_KEY = "gifter:paper";

export function isLookName(value: unknown): value is LookName {
  return typeof value === "string" && (LOOK_NAMES as string[]).includes(value);
}

/** The look on screen. */
export function currentLook(): LookName {
  if (typeof document === "undefined") return siteConfig.look;
  const shown = document.documentElement.dataset.look;
  return isLookName(shown) ? shown : siteConfig.look;
}

function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/** A page color as a CSS variable, so SVG and inline styles follow the look on screen. */
export function cssColor(name: ColorName): string {
  return `var(--gifter-${kebab(name)})`;
}

/** A gift-box color as a CSS variable. */
export function cssWrap(name: WrapName): string {
  return `var(--wrap-${name})`;
}

/** Gift-box colors as hex, for the 3D scene (WebGL and canvas can't read CSS variables). */
export function wrapColors(look: LookName = currentLook()): WrapColors {
  return LOOKS[look].wrap;
}

function variables(look: LookName): string {
  const { colors, wrap, scheme, sprig } = LOOKS[look];
  const page = Object.entries(colors).map(([name, value]) => `--gifter-${kebab(name)}:${value}`);
  const box = Object.entries(wrap).map(([name, value]) => `--wrap-${name}:${value}`);
  return [`color-scheme:${scheme}`, ...page, ...box, `--sprig:${sprig ? "inline" : "none"}`].join(";");
}

/** All palettes as CSS variables on <html>. The root layout prints this once. */
export function lookCss(): string {
  return [`:root{${variables(siteConfig.look)}}`, ...LOOK_NAMES.map((name) => `:root[data-look="${name}"]{${variables(name)}}`)].join("");
}

/** Runs before the first paint, so another look never flashes the site's own one first. */
export const lookScript = `(function(){try{var n=${JSON.stringify(LOOK_NAMES)},ok=function(v){return n.indexOf(v)>=0},q=new URLSearchParams(location.search).get("look");if(ok(q))sessionStorage.setItem("${PREVIEW_KEY}",q);var l=sessionStorage.getItem("${PREVIEW_KEY}");${
  siteConfig.paperPicker
    ? `if(!ok(l)){var p=(localStorage.getItem("${PICK_KEY}")||"").split(":");l=p[0]==="${siteConfig.look}"?p[1]:null}`
    : ""
}if(ok(l))document.documentElement.dataset.look=l}catch(e){}})()`;

/* ------------------------------ changing the look ----------------------------- */

const listeners = new Set<() => void>();

/** Calls `listener` whenever the visitor picks another look. Returns the function that stops it. */
export function subscribeLook(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Phones color their status bar like the header, so it has to follow the look too. */
export function paintStatusBar() {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", LOOKS[currentLook()].colors.paper);
}

/** Puts a look on the page (CSS, drawings and the 3D box) and remembers it in this browser. */
export function pickLook(look: LookName) {
  document.documentElement.dataset.look = look;
  try {
    window.sessionStorage.removeItem(PREVIEW_KEY);
    if (look === siteConfig.look) window.localStorage.removeItem(PICK_KEY);
    else window.localStorage.setItem(PICK_KEY, `${siteConfig.look}:${look}`);
  } catch {
    // Storage blocked: the look still changes, it is just not remembered.
  }
  paintStatusBar();
  listeners.forEach((listener) => listener());
}

/* -------------------------------- first frame -------------------------------- */

/**
 * The first frame draws the words, boxes and colors; the printed paper and the cut-in label
 * corners join as soon as that frame is on screen (see html[data-frame] in globals.css). A phone
 * that opens the site for the first time needs about 0.2 s extra to draw them, and the words
 * should not wait for that. Without JavaScript everything is drawn at once.
 */
export const firstFrameScript = `(function(h){try{var done=function(){delete h.dataset.frame};new PerformanceObserver(function(list,o){if(list.getEntriesByName("first-contentful-paint").length){o.disconnect();done()}}).observe({type:"paint",buffered:true});h.dataset.frame="first";setTimeout(done,2000)}catch(e){}})(document.documentElement)`;
