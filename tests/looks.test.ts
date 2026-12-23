import { afterEach, describe, expect, it, vi } from "vitest";
import { LOOKS, siteConfig, type ColorName, type LookName, type WrapName } from "@/config/site";
import { boxLook, describeBox } from "@/lib/box";
import { cssColor, cssWrap, firstFrameScript, isLookName, lookCss, lookScript, pickLook, subscribeLook, wrapColors } from "@/lib/look";
import { illustrationColors, isLightWrap, PAPER, RIBBON, ribbonOn, sprigOn, TAG, tagOn } from "@/lib/theme";
import { INTERESTS, OCCASIONS, RELATIONSHIPS } from "@/lib/types";
import { makeAnswers } from "./support/make-gift";

const NAMES = Object.keys(LOOKS) as LookName[];
const PAPERS = Object.values(PAPER);

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two hex colors, from 1 (the same) to 21 (black on white). */
function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** Every text color with each surface it is used on. */
const TEXT: ReadonlyArray<readonly [ColorName, readonly ColorName[]]> = [
  ["ink", ["background", "surface", "panel", "primarySoft"]],
  ["inkSoft", ["background", "surface", "panel", "primarySoft", "glow"]],
  ["heading", ["background", "surface", "panel"]],
  ["primary", ["background", "surface", "panel", "primarySoft"]],
  ["accent", ["background", "surface", "panel"]],
  ["error", ["background", "surface", "panel"]],
  ["onPrimary", ["primary", "primaryStrong"]],
  ["onBadge", ["badge"]],
  // Text also crosses the printed motifs, so it has to stay readable on top of them.
  ["onPaper", ["paper", "paperMotif"]],
  ["foil", ["paper", "paperMotif"]],
  // The toast and the buttons on paper turn the pair around.
  ["background", ["ink"]],
  ["paper", ["foil", "stamp", "stampStrong"]],
];

describe.each(NAMES)("the %s look", (name) => {
  const { colors, wrap, sprig } = LOOKS[name];

  it("uses full hex colors only (the 3D box and the social preview read them)", () => {
    for (const value of [...Object.values(colors), ...Object.values(wrap)]) expect(value).toMatch(/^#[0-9A-F]{6}$/);
  });

  it("keeps all text at 4.5:1 or more", () => {
    for (const [text, surfaces] of TEXT) {
      for (const surface of surfaces) {
        expect(contrast(colors[text], colors[surface]), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("keeps borders of controls and the focus ring at 3:1 or more", () => {
    for (const surface of ["background", "surface", "panel"] as const) {
      expect(contrast(colors.lineStrong, colors[surface]), `lineStrong on ${surface}`).toBeGreaterThanOrEqual(3);
      expect(contrast(colors.accent, colors[surface]), `accent on ${surface}`).toBeGreaterThanOrEqual(3);
    }
    expect(contrast(colors.foil, colors.paper)).toBeGreaterThanOrEqual(3);
    expect(contrast(colors.stamp, colors.paper)).toBeGreaterThanOrEqual(3);
  });

  it("orders the gift-box colors from light to dark", () => {
    const order: WrapName[] = ["pale", "tint", "mid", "vivid", "deep", "dark"];
    const light = order.map((color) => luminance(wrap[color]));
    expect(light).toEqual([...light].sort((a, b) => b - a));
  });

  it("keeps every ribbon visible on every paper", () => {
    for (const { paper } of PAPERS) {
      for (const occasion of OCCASIONS) {
        const ribbon = ribbonOn(RIBBON[occasion], paper);
        expect(contrast(wrap[ribbon], wrap[paper]), `${ribbon} ribbon on ${paper} paper`).toBeGreaterThanOrEqual(1.5);
      }
    }
  });

  it.runIf(sprig)("keeps the evergreen sprig visible on every paper and next to every ribbon", () => {
    for (const { paper } of PAPERS) {
      for (const occasion of OCCASIONS) {
        const ribbon = ribbonOn(RIBBON[occasion], paper);
        const color = sprigOn(paper, ribbon);
        expect(color).not.toBe(ribbon);
        expect(contrast(wrap[color], wrap[paper]), `${color} sprig on ${paper} paper`).toBeGreaterThanOrEqual(1.4);
      }
    }
  });

  it("keeps every printed motif visible on its paper", () => {
    for (const { paper, motif } of PAPERS) {
      expect(contrast(wrap[motif], wrap[paper]), `${motif} on ${paper}`).toBeGreaterThanOrEqual(1.5);
    }
  });

  it("writes tags in dark ink on a light tag that differs from the paper", () => {
    for (const relationship of ["none", ...RELATIONSHIPS] as const) {
      for (const { paper } of PAPERS) {
        const tag = tagOn(TAG[relationship], paper);
        expect(tag).not.toBe(paper);
        expect(isLightWrap(tag)).toBe(true);
        expect(contrast(wrap.dark, wrap[tag]), `text on a ${tag} tag`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("draws gift cards with a readable line on the disc", () => {
    expect(contrast(wrap.dark, wrap.pale)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(wrap.dark, wrap.tint)).toBeGreaterThanOrEqual(4.5);
  });

  it("names the ribbon in words that fit the look", () => {
    const answers = makeAnswers({ interests: ["music"], subInterests: [], occasion: "birthday" });
    const words = describeBox(boxLook(answers), name);
    expect(words).not.toMatch(/[{}]|undefined/);
    expect(words.length).toBeGreaterThan(20);
  });
});

describe("choosing a look", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("wears one of the looks, with its palette in siteConfig", () => {
    expect(isLookName(siteConfig.look)).toBe(true);
    expect(siteConfig.colors).toBe(LOOKS[siteConfig.look].colors);
  });

  it("accepts only the names of the looks", () => {
    for (const name of ["green", "blue", "gold"]) expect(isLookName(name)).toBe(true);
    for (const value of ["", "red", null, undefined, 1, "Blue"]) expect(isLookName(value)).toBe(false);
  });

  it("prints every palette as CSS variables", () => {
    const css = lookCss();
    for (const name of NAMES) {
      expect(css).toContain(`:root[data-look="${name}"]`);
      for (const value of [...Object.values(LOOKS[name].colors), ...Object.values(LOOKS[name].wrap)]) expect(css).toContain(value);
      expect(css.split(`:root[data-look="${name}"]`)[1]).toMatch(new RegExp(`^\\{[^}]*--sprig:${LOOKS[name].sprig ? "inline" : "none"}\\}`));
    }
    expect(css).toContain(`--gifter-ink-soft:${LOOKS.blue.colors.inkSoft}`);
    expect(css).toContain(`--wrap-vivid:${LOOKS.gold.wrap.vivid}`);
  });

  it("points drawings at variables, so they change with the look", () => {
    expect(cssColor("inkSoft")).toBe("var(--gifter-ink-soft)");
    expect(cssWrap("deep")).toBe("var(--wrap-deep)");
    for (const interest of [undefined, ...INTERESTS]) {
      for (const value of Object.values(illustrationColors(interest))) expect(value).toMatch(/^var\(--wrap-[a-z]+\)$/);
    }
  });

  it("gives the 3D box hex colors", () => {
    expect(wrapColors("gold")).toBe(LOOKS.gold.wrap);
    expect(wrapColors()).toBe(LOOKS[siteConfig.look].wrap);
  });

  /** A stand-in for localStorage or sessionStorage. */
  function storage(start: Record<string, string> = {}) {
    const store = new Map(Object.entries(start));
    return {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
      all: () => Object.fromEntries(store),
    };
  }

  /** Runs the script in <head> the way a browser does, before anything is drawn. */
  function open(search: string, tab: Record<string, string> = {}, browser: Record<string, string> = {}) {
    const [session, local] = [storage(tab), storage(browser)];
    const dataset: Record<string, string> = {};
    new Function("location", "sessionStorage", "localStorage", "document", lookScript)({ search }, session, local, { documentElement: { dataset } });
    return { shown: dataset.look, tab: session.all(), browser: local.all() };
  }

  const PREVIEW = "gifter:paper-preview";
  const PICK = "gifter:paper";
  const own = siteConfig.look;
  const [other, third] = NAMES.filter((name) => name !== own) as [LookName, LookName];

  it("keeps a preview from the address in the tab, and only for known looks", () => {
    expect(open(`?look=${other}`)).toEqual({ shown: other, tab: { [PREVIEW]: other }, browser: {} });
    expect(open("", { [PREVIEW]: other }).shown).toBe(other);
    expect(open(`?look=${third}`, { [PREVIEW]: other }).shown).toBe(third);
    expect(open("?look=%22%3E")).toEqual({ shown: undefined, tab: {}, browser: {} });
  });

  it("remembers the paper a visitor picked, until the site itself changes its look", () => {
    expect(open("", {}, { [PICK]: `${own}:${other}` }).shown).toBe(other);
    // A preview wins in its tab, without changing what was picked.
    expect(open(`?look=${third}`, {}, { [PICK]: `${own}:${other}` })).toEqual({
      shown: third,
      tab: { [PREVIEW]: third },
      browser: { [PICK]: `${own}:${other}` },
    });
    // Picked while the site wore another look: everyone sees the new one.
    expect(open("", {}, { [PICK]: `${third}:${other}` }).shown).toBeUndefined();
    for (const broken of ["", ":", `${own}:`, `${own}:pink`, other]) expect(open("", {}, { [PICK]: broken }).shown).toBeUndefined();
  });

  it("changes the page, the status bar and the 3D box when a paper is picked", () => {
    const [session, local] = [storage({ [PREVIEW]: third }), storage()];
    const dataset: Record<string, string> = {};
    const meta = { content: "", setAttribute: (_: string, value: string) => (meta.content = value) };
    vi.stubGlobal("document", { documentElement: { dataset }, querySelector: () => meta });
    vi.stubGlobal("window", { sessionStorage: session, localStorage: local });
    const told = vi.fn();
    const stop = subscribeLook(told);

    pickLook(other);
    expect(dataset.look).toBe(other);
    expect(wrapColors()).toBe(LOOKS[other].wrap);
    expect(meta.content).toBe(LOOKS[other].colors.paper);
    expect(session.all()).toEqual({});
    expect(local.all()).toEqual({ [PICK]: `${own}:${other}` });
    expect(open("", {}, local.all()).shown).toBe(other);
    expect(told).toHaveBeenCalledTimes(1);

    // Back to the site's own look: nothing to remember.
    pickLook(own);
    expect(local.all()).toEqual({});
    expect(told).toHaveBeenCalledTimes(2);
    stop();
    pickLook(third);
    expect(told).toHaveBeenCalledTimes(2);
  });

  it("still changes the paper when the browser blocks storage", () => {
    const dataset: Record<string, string> = {};
    const blocked = { removeItem: () => { throw new Error("blocked"); } };
    vi.stubGlobal("document", { documentElement: { dataset }, querySelector: () => null });
    vi.stubGlobal("window", { sessionStorage: blocked, localStorage: blocked });
    expect(() => pickLook(other)).not.toThrow();
    expect(dataset.look).toBe(other);
  });

  it("holds the printed paper back for one frame only, and never without the browser's paint signal", () => {
    const dataset: Record<string, string> = {};
    let report: ((names: string[]) => void) | undefined;
    let timer: (() => void) | undefined;
    class Observer {
      constructor(callback: (list: unknown, self: { disconnect: () => void }) => void) {
        report = (names) => callback({ getEntriesByName: (name: string) => names.filter((item) => item === name) }, { disconnect: () => {} });
      }
      observe() {}
    }
    const run = (observer: unknown) =>
      new Function("document", "PerformanceObserver", "setTimeout", firstFrameScript)({ documentElement: { dataset } }, observer, (done: () => void) => (timer = done));

    run(Observer);
    expect(dataset.frame).toBe("first");
    report!(["first-paint"]);
    expect(dataset.frame).toBe("first");
    report!(["first-paint", "first-contentful-paint"]);
    expect(dataset.frame).toBeUndefined();

    // If the signal never comes, a timer finishes the page; an old browser is never held back.
    run(Observer);
    timer!();
    expect(dataset.frame).toBeUndefined();
    run(undefined);
    expect(dataset.frame).toBeUndefined();
  });
});
