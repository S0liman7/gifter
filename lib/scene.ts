import { useSyncExternalStore } from "react";
import { revealDuration, SHAKE_MS } from "./reveal";
import type { QuizStep } from "./quiz";
import type { Answers } from "./types";

/**
 * State the 3D gift box shares with the page: where the box should sit, what it is doing
 * (hover, shake, reveal) and whether the 3D version is running at all.
 *
 * The quiz answers themselves stay in the one answers store (`lib/stores.ts`); both the
 * page and the scene read that. `source` is only set by pages that show answers which are
 * not the visitor's own (a shared results link, the /dev/box page).
 */

export type SceneMode = "svg" | "loading" | "ready";
export type FallbackReason = "reduced-motion" | "save-data" | "no-webgl" | "turned-off" | "failed";

/** Where on the page the box can sit, most specific first. */
export const ANCHOR_ROLES = ["dev", "stage", "dock", "quiz", "hero"] as const;
export type AnchorRole = (typeof ANCHOR_ROLES)[number];

export type SceneAnchor = { id: number; role: AnchorRole; el: HTMLElement };

export type RevealPlan = { id: number; start: number; duration: number; skipped: boolean };

export type SceneStats = {
  triangles: number;
  calls: number;
  textures: number;
  geometries: number;
  fps: number;
  dpr: number;
};

export type SceneState = {
  mode: SceneMode;
  /** A page asked for the 3D box right away (the /dev/box page) instead of after the first interaction. */
  requested: boolean;
  reason: FallbackReason | null;
  /** Answers to show instead of the visitor's own (shared results, /dev/box). */
  source: Answers | null;
  /** On the quiz: the step on screen. Answers after it are not shown, so Back undoes them. */
  step: QuizStep | null;
  /** The pointer is over the box (home page): the lid lifts and light comes out. */
  hover: boolean;
  /** When the last shake started (performance.now), or -Infinity. */
  shakeAt: number;
  /** When the box was last clicked on the home page, or -Infinity. */
  pokeAt: number;
  reveal: RevealPlan | null;
  /** Goes up by one each time a saved gift lands in the corner box. */
  savedPulse: number;
  /** Bumped whenever an anchor is added or removed. */
  anchorsVersion: number;
  stats: SceneStats | null;
};

type Listener = () => void;

const REVEAL_SEEN_KEY = "gifter:reveal-seen:v1";

let state: SceneState = {
  mode: "svg",
  requested: false,
  reason: null,
  source: null,
  step: null,
  hover: false,
  shakeAt: Number.NEGATIVE_INFINITY,
  pokeAt: Number.NEGATIVE_INFINITY,
  reveal: null,
  savedPulse: 0,
  anchorsVersion: 0,
  stats: null,
};
const serverState = state;
const listeners = new Set<Listener>();
let anchors: SceneAnchor[] = [];
let nextId = 1;

function setState(patch: Partial<SceneState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const scene = {
  get: (): SceneState => state,
  subscribe,

  setMode(mode: SceneMode, reason: FallbackReason | null = null) {
    if (state.mode === mode && state.reason === reason) return;
    setState({ mode, reason });
    if (typeof document !== "undefined") document.documentElement.dataset.box3d = mode;
  },

  /** Loads the 3D box now (when the device allows it). */
  request() {
    if (!state.requested) setState({ requested: true });
  },

  setSource(source: Answers | null) {
    if (state.source !== source) setState({ source });
  },

  setStep(step: QuizStep | null) {
    if (state.step !== step) setState({ step });
  },

  setHover(hover: boolean) {
    if (state.hover !== hover) setState({ hover });
  },

  shake() {
    setState({ shakeAt: now() });
  },

  /** A click on the waiting box: it jumps and lets out a little confetti. */
  poke() {
    setState({ pokeAt: now() });
  },

  /** Works out when and how long the results reveal plays; `start` leaves time for a shake to finish. */
  planReveal(): RevealPlan {
    const at = now();
    const afterShake = state.shakeAt + SHAKE_MS + 120;
    return {
      id: nextId++,
      start: Math.max(at + 380, afterShake),
      duration: revealDuration(readSeen()),
      skipped: false,
    };
  },

  startReveal(plan: RevealPlan) {
    writeSeen();
    setState({ reveal: plan });
  },

  skipReveal() {
    if (state.reveal && !state.reveal.skipped) setState({ reveal: { ...state.reveal, skipped: true } });
  },

  endReveal(id: number) {
    if (state.reveal?.id === id) setState({ reveal: null });
  },

  pulseSaved() {
    setState({ savedPulse: state.savedPulse + 1 });
  },

  setStats(stats: SceneStats) {
    setState({ stats });
  },

  /** Registers a place on the page where the box can sit. Returns the function that removes it. */
  addAnchor(role: AnchorRole, el: HTMLElement): () => void {
    const anchor = { id: nextId++, role, el };
    anchors = [...anchors, anchor];
    setState({ anchorsVersion: state.anchorsVersion + 1 });
    return () => {
      anchors = anchors.filter((item) => item.id !== anchor.id);
      setState({ anchorsVersion: state.anchorsVersion + 1 });
    };
  },

  anchors: (): readonly SceneAnchor[] => anchors,
};

/** True while a reveal is still playing (not finished and not skipped). */
export function isRevealing(plan: RevealPlan | null, at = now()): boolean {
  return Boolean(plan && !plan.skipped && at < plan.start + plan.duration);
}

/** How much of an anchor has to be in view before the box flies over from another one of the same kind. */
const ENOUGH_IN_VIEW = 0.3;

/**
 * A page can have the same kind of place twice (the top and the end of the home page). The box
 * stays where it is until the other one is really in view, so its flight is always seen.
 */
function inView(places: SceneAnchor[], current: HTMLElement | null): SceneAnchor {
  const share = (anchor: SceneAnchor) => {
    const rect = anchor.el.getBoundingClientRect();
    return rect.height > 0 ? (Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)) / rect.height : 0;
  };
  const here = places.find((anchor) => anchor.el === current) ?? places[0]!;
  const best = places.reduce((a, b) => (share(b) > share(a) ? b : a), here);
  return share(best) >= ENOUGH_IN_VIEW ? best : here;
}

/**
 * Picks the anchor the box should sit in: the most specific role that is on the page
 * (not display:none). During a reveal the stage wins over the corner dock. `current` is the
 * place it sits in now.
 */
export function pickAnchor(list: readonly SceneAnchor[], revealing: boolean, current: HTMLElement | null = null): SceneAnchor | null {
  const visible = list.filter((anchor) => anchor.el.isConnected && anchor.el.getClientRects().length > 0);
  for (const role of ANCHOR_ROLES) {
    if (role === "stage" && !revealing) continue;
    if (role === "dock" && revealing && visible.some((anchor) => anchor.role === "stage")) continue;
    const places = visible.filter((anchor) => anchor.role === role);
    if (places.length === 1) return places[0]!;
    if (places.length > 1) return inView(places, current);
  }
  return null;
}

export function useScene<T>(select: (state: SceneState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(serverState),
  );
}

function now(): number {
  return typeof performance === "undefined" ? 0 : performance.now();
}

function readSeen(): boolean {
  try {
    return window.localStorage.getItem(REVEAL_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function writeSeen() {
  try {
    window.localStorage.setItem(REVEAL_SEEN_KEY, "1");
  } catch {
    // Private mode: the full reveal simply plays again next time.
  }
}
