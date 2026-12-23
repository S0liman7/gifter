import type { LookName } from "@/config/site";
import { currentLook } from "@/lib/look";

/**
 * Light for the 3D box in each look. The canvas has no tone mapping, so these numbers decide what
 * "white paper" looks like: the lid is lit to full white, the front stays close to white and the
 * side falls into a shade of the look's own color (green, blue or warm bronze), never into gray.
 */
type SceneLight = {
  /** Light from above, light from below, and how strong the two are together. */
  sky: string;
  ground: string;
  ambient: number;
  key: string;
  keyStrength: number;
  /** Light inside the box when the lid lifts, and its halo. */
  inner: string;
  glow: readonly [string, string, string];
  /** Card on the inside of the box and lid. */
  card: string;
  /** The soft shine of the satin ribbon. */
  sheen: string;
};

const LIGHTS: Record<LookName, SceneLight> = {
  green: {
    sky: "#FFFFFF",
    ground: "#9ADFC4",
    ambient: 2.4,
    key: "#FFFFFF",
    keyStrength: 2.05,
    inner: "#D8FFEE",
    glow: ["rgba(255,255,255,1)", "rgba(190,246,222,0.55)", "rgba(110,214,160,0)"],
    card: "#EFFAF6",
    sheen: "#8CFFBE",
  },
  blue: {
    sky: "#FFFFFF",
    ground: "#A9C2FF",
    ambient: 2.45,
    key: "#FFFFFF",
    keyStrength: 2,
    inner: "#DCE7FF",
    glow: ["rgba(255,255,255,1)", "rgba(205,221,255,0.55)", "rgba(160,190,255,0)"],
    card: "#F4F7FF",
    sheen: "#FFFFFF",
  },
  gold: {
    sky: "#FFFAF0",
    ground: "#F2DFB4",
    ambient: 2.3,
    key: "#FFF1D6",
    keyStrength: 2.1,
    inner: "#FFCF7A",
    glow: ["rgba(255,241,205,1)", "rgba(240,195,105,0.55)", "rgba(200,140,50,0)"],
    card: "#F4E6C4",
    sheen: "#FFFFFF",
  },
};

export function sceneLight(look: LookName = currentLook()): SceneLight {
  return LIGHTS[look];
}
