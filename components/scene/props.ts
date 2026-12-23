import type { BufferGeometry } from "three";
import type { LookName, WrapColors } from "@/config/site";
import type { PropKind } from "@/lib/box3d";
import { currentLook, wrapColors } from "@/lib/look";
import { buildParts, type Group, type Part, type Vec3 } from "./build";

/**
 * The little objects that circle the box, one per interest. Each is about 0.22 box units
 * across and made of simple shapes in the look's own colors, like small ceramic charms.
 * `T` holds the gift-box colors of config/site.ts (pale, tint, mid, vivid, deep, dark, metal).
 */

const HALF = Math.PI / 2;

function box(size: Vec3, color: string, at?: Vec3, turn?: Vec3, round?: number): Part {
  return { shape: round ? { box: size, round } : { box: size }, color, at, turn };
}
function ball(radius: number, color: string, at?: Vec3, size?: number | Vec3, segments?: number): Part {
  return { shape: { sphere: radius, segments }, color, at, size };
}
function tube(top: number, bottom: number, height: number, color: string, at?: Vec3, turn?: Vec3, segments?: number): Part {
  return { shape: { cylinder: [top, bottom, height], segments }, color, at, turn };
}
function cone(radius: number, height: number, color: string, at?: Vec3, turn?: Vec3, segments?: number): Part {
  return { shape: { cone: [radius, height], segments }, color, at, turn };
}
function ring(radius: number, thickness: number, color: string, at?: Vec3, turn?: Vec3, arc?: number): Part {
  return { shape: { torus: [radius, thickness], arc }, color, at, turn };
}

/** The 12 directions of an icosahedron's corners: where a football's patches sit. */
function icosahedronCorners(): Vec3[] {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw: Vec3[] = [
    [0, 1, phi], [0, 1, -phi], [0, -1, phi], [0, -1, -phi],
    [1, phi, 0], [1, -phi, 0], [-1, phi, 0], [-1, -phi, 0],
    [phi, 0, 1], [phi, 0, -1], [-phi, 0, 1], [-phi, 0, -1],
  ];
  return raw.map(([x, y, z]) => {
    const length = Math.hypot(x, y, z);
    return [x / length, y / length, z / length] as Vec3;
  });
}

const propsIn = (T: WrapColors): Record<PropKind, Array<Part | Group>> => ({
  controller: [
    box([0.2, 0.07, 0.1], T.deep, [0, 0, 0], undefined, 0.03),
    ball(0.042, T.deep, [-0.075, -0.024, 0.01]),
    ball(0.042, T.deep, [0.075, -0.024, 0.01]),
    box([0.046, 0.012, 0.014], T.pale, [-0.052, 0.034, 0.005]),
    box([0.014, 0.012, 0.046], T.pale, [-0.052, 0.034, 0.005]),
    ball(0.011, T.mid, [0.048, 0.035, -0.008]),
    ball(0.011, T.mid, [0.07, 0.035, 0.014]),
  ],
  monitor: [
    box([0.25, 0.155, 0.018], T.dark, [0, 0.02, 0], undefined, 0.01),
    box([0.222, 0.128, 0.004], T.vivid, [0, 0.022, 0.009]),
    tube(0.012, 0.012, 0.05, T.metal, [0, -0.075, -0.004]),
    box([0.11, 0.012, 0.06], T.metal, [0, -0.1, 0], undefined, 0.005),
  ],
  handheld: [
    box([0.14, 0.1, 0.026], T.pale, [0, 0, 0], undefined, 0.01),
    box([0.11, 0.07, 0.004], T.dark, [0, 0, 0.013]),
    box([0.05, 0.1, 0.028], T.vivid, [-0.09, 0, 0], undefined, 0.02),
    box([0.05, 0.1, 0.028], T.mid, [0.09, 0, 0], undefined, 0.02),
    ball(0.01, T.dark, [-0.09, 0.02, 0.014]),
    ball(0.01, T.dark, [0.09, -0.02, 0.014]),
  ],
  phone: [
    box([0.11, 0.21, 0.016], T.dark, [0, 0, 0], undefined, 0.016),
    box([0.096, 0.18, 0.003], T.vivid, [0, 0, 0.0085]),
    ball(0.008, T.metal, [0, 0.092, 0.009]),
  ],
  dice: [
    {
      parts: [
        box([0.1, 0.1, 0.1], T.pale, undefined, undefined, 0.018),
        ball(0.011, T.dark, [0, 0.051, 0]),
        ball(0.011, T.dark, [0.025, 0.051, 0.025]),
        ball(0.011, T.dark, [-0.025, 0.051, -0.025]),
      ],
      at: [-0.055, -0.01, 0],
      turn: [0.25, 0.4, 0.1],
    },
    {
      parts: [
        box([0.085, 0.085, 0.085], T.deep, undefined, undefined, 0.016),
        ball(0.01, T.pale, [0.02, 0.044, 0.02]),
        ball(0.01, T.pale, [-0.02, 0.044, -0.02]),
      ],
      at: [0.06, 0.03, 0.02],
      turn: [0.5, -0.3, 0.45],
    },
  ],
  paw: [
    ball(0.06, T.deep, [0, -0.03, 0], [1.2, 1, 0.45]),
    ball(0.026, T.deep, [-0.075, 0.03, 0], [1, 1.15, 0.5]),
    ball(0.026, T.deep, [-0.028, 0.072, 0], [1, 1.15, 0.5]),
    ball(0.026, T.deep, [0.028, 0.072, 0], [1, 1.15, 0.5]),
    ball(0.026, T.deep, [0.075, 0.03, 0], [1, 1.15, 0.5]),
  ],
  bone: [
    tube(0.022, 0.022, 0.16, T.pale, [0, 0, 0], [0, 0, HALF]),
    ball(0.032, T.pale, [-0.085, 0.024, 0]),
    ball(0.032, T.pale, [-0.085, -0.024, 0]),
    ball(0.032, T.pale, [0.085, 0.024, 0]),
    ball(0.032, T.pale, [0.085, -0.024, 0]),
  ],
  yarn: [
    ball(0.078, T.mid, [0, 0, 0], 1, 20),
    ring(0.078, 0.006, T.vivid, [0, 0, 0], [0.3, 0, 0]),
    ring(0.078, 0.006, T.vivid, [0, 0, 0], [HALF, 0.5, 0]),
    ring(0.078, 0.006, T.vivid, [0, 0, 0], [1.1, 1.2, 0.4]),
    { shape: { ribbon: [[0.06, -0.05, 0.02], [0.1, -0.08, 0.03], [0.13, -0.07, 0.0], [0.15, -0.1, -0.02]], width: 0.01, thickness: 0.008 }, color: T.mid },
  ],
  birdhouse: [
    box([0.11, 0.12, 0.1], T.vivid, [0, -0.02, 0]),
    box([0.1, 0.012, 0.12], T.deep, [-0.033, 0.065, 0], [0, 0, 0.62]),
    box([0.1, 0.012, 0.12], T.deep, [0.033, 0.065, 0], [0, 0, -0.62]),
    tube(0.02, 0.02, 0.01, T.dark, [0, 0.0, 0.051], [HALF, 0, 0]),
    tube(0.005, 0.005, 0.04, T.metal, [0, -0.045, 0.06], [HALF, 0, 0]),
  ],
  fish: [
    ball(0.06, T.vivid, [0, 0, 0], [1.6, 1, 0.5]),
    cone(0.048, 0.07, T.mid, [-0.115, 0, 0], [0, 0, HALF], 4),
    ball(0.012, T.pale, [0.06, 0.015, 0.024]),
    ball(0.006, T.dark, [0.063, 0.015, 0.03]),
    cone(0.02, 0.05, T.mid, [0.0, 0.065, 0], [0, 0, -0.4], 4),
  ],
  ball: [
    ball(0.085, T.pale, [0, 0, 0], 1, 20),
    ...icosahedronCorners().map(
      (direction): Part => ({
        shape: { cylinder: [0.027, 0.027, 0.01], segments: 5 },
        color: T.dark,
        at: [direction[0] * 0.081, direction[1] * 0.081, direction[2] * 0.081],
        align: direction,
      }),
    ),
  ],
  basketball: [
    ball(0.085, T.vivid, [0, 0, 0], 1, 20),
    ring(0.086, 0.004, T.dark, [0, 0, 0], [HALF, 0, 0]),
    ring(0.086, 0.004, T.dark, [0, 0, 0], [0, HALF, 0]),
    ring(0.06, 0.004, T.dark, [0.06, 0, 0], [0, HALF, 0]),
    ring(0.06, 0.004, T.dark, [-0.06, 0, 0], [0, HALF, 0]),
  ],
  sneaker: [
    box([0.22, 0.026, 0.085], T.pale, [0, -0.04, 0], undefined, 0.012),
    box([0.15, 0.075, 0.08], T.vivid, [-0.03, 0.008, 0], undefined, 0.03),
    ball(0.045, T.vivid, [0.055, -0.012, 0], [1.4, 0.75, 0.9]),
    box([0.012, 0.006, 0.05], T.pale, [-0.01, 0.047, 0]),
    box([0.012, 0.006, 0.05], T.pale, [0.015, 0.04, 0]),
    box([0.012, 0.006, 0.05], T.pale, [-0.035, 0.05, 0]),
    box([0.03, 0.03, 0.06], T.deep, [-0.1, 0.03, 0], undefined, 0.012),
  ],
  dumbbell: [
    tube(0.012, 0.012, 0.22, T.metal, [0, 0, 0], [0, 0, HALF]),
    tube(0.055, 0.055, 0.032, T.dark, [-0.07, 0, 0], [0, 0, HALF]),
    tube(0.055, 0.055, 0.032, T.dark, [0.07, 0, 0], [0, 0, HALF]),
    tube(0.042, 0.042, 0.02, T.deep, [-0.098, 0, 0], [0, 0, HALF]),
    tube(0.042, 0.042, 0.02, T.deep, [0.098, 0, 0], [0, 0, HALF]),
  ],
  yogamat: [
    tube(0.048, 0.048, 0.21, T.mid, [0, 0, 0], [0, 0, HALF], 22),
    ring(0.03, 0.006, T.vivid, [0.106, 0, 0], [0, HALF, 0]),
    ring(0.05, 0.006, T.deep, [-0.05, 0, 0], [0, HALF, 0]),
    ring(0.05, 0.006, T.deep, [0.05, 0, 0], [0, HALF, 0]),
  ],
  trophy: [
    box([0.1, 0.03, 0.1], T.deep, [0, -0.095, 0], undefined, 0.006),
    tube(0.014, 0.02, 0.05, T.mid, [0, -0.055, 0]),
    { shape: { lathe: [[0.0, 0], [0.03, 0.005], [0.055, 0.03], [0.065, 0.08], [0.068, 0.1], [0.062, 0.1]] }, color: T.mid, at: [0, -0.035, 0] },
    ring(0.028, 0.007, T.mid, [-0.068, 0.025, 0], [0, 0, HALF], Math.PI),
    ring(0.028, 0.007, T.mid, [0.068, 0.025, 0], [0, 0, -HALF], Math.PI),
  ],
  headphones: [
    ring(0.09, 0.013, T.deep, [0, -0.005, 0], [0, 0, 0], Math.PI),
    tube(0.042, 0.042, 0.036, T.dark, [-0.092, -0.02, 0], [0, 0, HALF]),
    tube(0.042, 0.042, 0.036, T.dark, [0.092, -0.02, 0], [0, 0, HALF]),
    tube(0.036, 0.036, 0.014, T.mid, [-0.07, -0.02, 0], [0, 0, HALF]),
    tube(0.036, 0.036, 0.014, T.mid, [0.07, -0.02, 0], [0, 0, HALF]),
  ],
  record: [
    tube(0.105, 0.105, 0.008, T.dark, [0, 0, 0], [HALF, 0, 0], 36),
    ring(0.07, 0.002, T.metal, [0, 0, 0.004]),
    ring(0.088, 0.002, T.metal, [0, 0, 0.004]),
    tube(0.036, 0.036, 0.01, T.vivid, [0, 0, 0], [HALF, 0, 0], 24),
    tube(0.006, 0.006, 0.012, T.pale, [0, 0, 0], [HALF, 0, 0]),
  ],
  guitar: [
    ball(0.062, T.vivid, [0, -0.05, 0], [1, 1, 0.35]),
    ball(0.047, T.vivid, [0, 0.02, 0], [1, 1, 0.35]),
    tube(0.02, 0.02, 0.006, T.dark, [0, -0.02, 0.019], [HALF, 0, 0]),
    box([0.024, 0.13, 0.012], T.deep, [0, 0.105, 0.004]),
    box([0.036, 0.04, 0.014], T.deep, [0, 0.18, 0.004], undefined, 0.006),
    box([0.04, 0.008, 0.008], T.dark, [0, -0.075, 0.022]),
  ],
  keys: [
    box([0.25, 0.03, 0.1], T.dark, [0, -0.012, 0], undefined, 0.008),
    ...Array.from({ length: 7 }, (_, i): Part => box([0.03, 0.012, 0.075], T.pale, [-0.105 + i * 0.035, 0.008, 0.008])),
    ...[0, 1, 3, 4, 5].map((i): Part => box([0.018, 0.012, 0.045], T.dark, [-0.0875 + i * 0.035, 0.016, -0.008])),
  ],
  mic: [
    ball(0.046, T.metal, [0, 0.06, 0], 1, 18),
    ring(0.047, 0.006, T.mid, [0, 0.045, 0], [HALF, 0, 0]),
    tube(0.02, 0.013, 0.14, T.dark, [0, -0.04, 0]),
    tube(0.008, 0.008, 0.02, T.mid, [0, -0.01, 0.016], [HALF, 0, 0]),
  ],
  speaker: [
    box([0.13, 0.18, 0.1], T.dark, [0, 0, 0], undefined, 0.016),
    tube(0.044, 0.044, 0.012, T.metal, [0, -0.03, 0.05], [HALF, 0, 0], 24),
    tube(0.018, 0.018, 0.014, T.mid, [0, -0.03, 0.052], [HALF, 0, 0]),
    tube(0.02, 0.02, 0.012, T.metal, [0, 0.05, 0.05], [HALF, 0, 0]),
  ],
  book: [
    box([0.16, 0.21, 0.045], T.deep, [0, 0, 0], undefined, 0.006),
    box([0.15, 0.198, 0.036], T.pale, [0.007, 0, 0]),
    box([0.012, 0.21, 0.047], T.mid, [-0.074, 0, 0]),
    box([0.08, 0.012, 0.003], T.mid, [0.01, 0.05, 0.023]),
  ],
  crystal: [
    { shape: { octa: 0.075 }, color: T.mid, size: [1, 1.6, 1], turn: [0, 0.4, 0.08] },
    { shape: { octa: 0.042 }, color: T.vivid, size: [1, 1.6, 1], at: [0.07, -0.05, 0.02], turn: [0, 0.2, -0.3] },
    { shape: { octa: 0.03 }, color: T.tint, size: [1, 1.6, 1], at: [-0.065, -0.06, 0.02], turn: [0, 0.6, 0.35] },
  ],
  magnifier: [
    ring(0.058, 0.013, T.deep, [-0.02, 0.025, 0]),
    tube(0.055, 0.055, 0.006, T.tint, [-0.02, 0.025, 0], [HALF, 0, 0], 24),
    tube(0.013, 0.015, 0.1, T.dark, [0.055, -0.055, 0], [0, 0, 0.8]),
  ],
  glasses: [
    ring(0.042, 0.008, T.deep, [-0.052, 0, 0]),
    ring(0.042, 0.008, T.deep, [0.052, 0, 0]),
    tube(0.035, 0.035, 0.004, T.tint, [-0.052, 0, 0], [HALF, 0, 0]),
    tube(0.035, 0.035, 0.004, T.tint, [0.052, 0, 0], [HALF, 0, 0]),
    ring(0.014, 0.006, T.deep, [0, 0.008, 0], [0, 0, 0], Math.PI),
    box([0.006, 0.006, 0.12], T.deep, [-0.095, 0.01, -0.06]),
    box([0.006, 0.006, 0.12], T.deep, [0.095, 0.01, -0.06]),
  ],
  bubble: [
    ball(0.075, T.pale, [0, 0.02, 0], [1.45, 1, 0.45], 20),
    cone(0.03, 0.06, T.pale, [-0.06, -0.055, 0], [0, 0, 2.6], 10),
    ball(0.012, T.vivid, [-0.04, 0.02, 0.034]),
    ball(0.012, T.vivid, [0, 0.02, 0.034]),
    ball(0.012, T.vivid, [0.04, 0.02, 0.034]),
  ],
  ereader: [
    box([0.14, 0.2, 0.014], T.metal, [0, 0, 0], undefined, 0.014),
    box([0.115, 0.15, 0.003], T.tint, [0, 0.01, 0.0075]),
    ...[0.05, 0.03, 0.01, -0.01, -0.03].map((y): Part => box([0.085, 0.006, 0.002], T.metal, [0, y, 0.0095])),
  ],
  pot: [
    tube(0.072, 0.066, 0.085, T.deep, [0, -0.02, 0], undefined, 24),
    tube(0.075, 0.075, 0.012, T.metal, [0, 0.028, 0], undefined, 24),
    ball(0.014, T.dark, [0, 0.042, 0]),
    ring(0.018, 0.006, T.dark, [-0.08, 0.0, 0], [HALF, 0, 0]),
    ring(0.018, 0.006, T.dark, [0.08, 0.0, 0], [HALF, 0, 0]),
  ],
  cupcake: [
    tube(0.055, 0.04, 0.06, T.vivid, [0, -0.04, 0], undefined, 16),
    ball(0.06, T.pale, [0, 0.0, 0], [1, 0.72, 1]),
    ball(0.04, T.pale, [0, 0.035, 0], [1, 0.8, 1]),
    ball(0.016, T.mid, [0, 0.07, 0]),
  ],
  flame: [
    ball(0.05, T.mid, [0, -0.04, 0], 1, 18),
    cone(0.05, 0.12, T.mid, [0, 0.04, 0], undefined, 18),
    ball(0.026, T.pale, [0, -0.045, 0.03]),
    cone(0.026, 0.06, T.pale, [0, -0.005, 0.03], undefined, 12),
  ],
  mug: [
    tube(0.052, 0.05, 0.11, T.pale, [0, 0, 0], undefined, 22),
    ring(0.032, 0.011, T.pale, [0.055, 0, 0]),
    tube(0.047, 0.047, 0.004, T.dark, [0, 0.054, 0], undefined, 22),
    tube(0.053, 0.053, 0.02, T.vivid, [0, -0.02, 0], undefined, 22),
  ],
  teapot: [
    ball(0.07, T.mid, [0, -0.01, 0], [1, 0.82, 1], 20),
    tube(0.01, 0.018, 0.08, T.mid, [0.082, 0.0, 0], [0, 0, -0.85]),
    ring(0.03, 0.009, T.mid, [-0.075, 0.0, 0]),
    tube(0.035, 0.04, 0.012, T.deep, [0, 0.052, 0]),
    ball(0.013, T.deep, [0, 0.066, 0]),
  ],
  pepper: [
    ball(0.035, T.vivid, [0, 0.05, 0], [1, 0.8, 1]),
    cone(0.035, 0.15, T.vivid, [0.02, -0.035, 0], [0, 0, Math.PI + 0.25], 16),
    tube(0.008, 0.01, 0.04, T.deep, [-0.005, 0.085, 0], [0, 0, 0.4]),
    ball(0.02, T.deep, [0, 0.07, 0], [1.4, 0.5, 1.4]),
  ],
  bulb: [
    ball(0.065, T.tint, [0, 0.03, 0], 1, 20),
    ring(0.018, 0.004, T.mid, [0, 0.03, 0]),
    tube(0.032, 0.028, 0.035, T.metal, [0, -0.05, 0]),
    tube(0.022, 0.016, 0.025, T.dark, [0, -0.078, 0]),
  ],
  camera: [
    box([0.2, 0.12, 0.07], T.dark, [0, 0, 0], undefined, 0.016),
    tube(0.044, 0.044, 0.05, T.metal, [0.0, -0.005, 0.045], [HALF, 0, 0], 24),
    tube(0.032, 0.032, 0.052, T.vivid, [0.0, -0.005, 0.047], [HALF, 0, 0], 24),
    box([0.04, 0.022, 0.012], T.pale, [-0.06, 0.04, 0.032]),
    tube(0.012, 0.012, 0.016, T.mid, [0.065, 0.066, 0]),
  ],
  gear: [
    {
      parts: [
        tube(0.07, 0.07, 0.03, T.deep, [0, 0, 0], undefined, 24),
        tube(0.025, 0.025, 0.034, T.dark, [0, 0, 0], undefined, 16),
        ...Array.from({ length: 8 }, (_, i): Part => {
          const angle = (i / 8) * Math.PI * 2;
          return box([0.03, 0.03, 0.028], T.deep, [Math.cos(angle) * 0.078, 0, Math.sin(angle) * 0.078], [0, -angle, 0]);
        }),
      ],
      turn: [HALF, 0, 0],
    },
  ],
  lamp: [
    tube(0.055, 0.06, 0.016, T.deep, [0, -0.1, 0], undefined, 22),
    tube(0.008, 0.008, 0.12, T.metal, [-0.02, -0.045, 0], [0, 0, 0.35]),
    tube(0.008, 0.008, 0.09, T.metal, [0.0, 0.05, 0], [0, 0, -0.9]),
    cone(0.05, 0.07, T.mid, [0.05, 0.06, 0], [0, 0, -2.4], 20),
    ball(0.018, T.mid, [0.06, 0.05, 0]),
  ],
  hanger: [
    ring(0.022, 0.006, T.metal, [0, 0.085, 0], [0, 0, -HALF], Math.PI * 1.4),
    tube(0.006, 0.006, 0.04, T.metal, [0, 0.05, 0]),
    tube(0.007, 0.007, 0.24, T.deep, [0, -0.06, 0], [0, 0, HALF]),
    tube(0.007, 0.007, 0.145, T.deep, [-0.058, -0.005, 0], [0, 0, 1.0]),
    tube(0.007, 0.007, 0.145, T.deep, [0.058, -0.005, 0], [0, 0, -1.0]),
  ],
  ring: [
    ring(0.055, 0.013, T.pale, [0, -0.02, 0], [0.4, 0, 0]),
    { shape: { octa: 0.034 }, color: T.mid, at: [0, 0.05, 0.02], size: [1, 1.2, 1] },
    tube(0.012, 0.018, 0.02, T.pale, [0, 0.03, 0.015]),
  ],
  watch: [
    tube(0.052, 0.052, 0.018, T.pale, [0, 0, 0], [HALF, 0, 0], 24),
    ring(0.052, 0.009, T.deep, [0, 0, 0.006]),
    box([0.045, 0.075, 0.012], T.dark, [0, 0.095, -0.004], undefined, 0.006),
    box([0.045, 0.075, 0.012], T.dark, [0, -0.095, -0.004], undefined, 0.006),
    box([0.004, 0.036, 0.003], T.dark, [0, 0.014, 0.011]),
    box([0.026, 0.004, 0.003], T.vivid, [0.011, 0, 0.012]),
  ],
  bag: [
    box([0.19, 0.13, 0.075], T.deep, [0, -0.02, 0], undefined, 0.022),
    ring(0.05, 0.009, T.dark, [0, 0.045, 0], [0, 0, 0], Math.PI),
    box([0.035, 0.022, 0.01], T.mid, [0, 0.02, 0.04], undefined, 0.004),
    box([0.19, 0.012, 0.077], T.vivid, [0, 0.03, 0]),
  ],
  beanie: [
    { shape: { sphere: 0.072, segments: 20, hemisphere: true }, color: T.vivid, at: [0, -0.01, 0], size: [1, 1.05, 1] },
    ring(0.07, 0.022, T.mid, [0, -0.015, 0], [HALF, 0, 0]),
    ball(0.027, T.pale, [0, 0.075, 0], 1, 14),
  ],
  jar: [
    tube(0.058, 0.058, 0.07, T.pale, [0, -0.02, 0], undefined, 22),
    tube(0.061, 0.061, 0.03, T.mid, [0, 0.03, 0], undefined, 22),
    tube(0.059, 0.059, 0.026, T.deep, [0, -0.025, 0], undefined, 22),
  ],
  lipstick: [
    tube(0.026, 0.026, 0.08, T.dark, [0, -0.05, 0], undefined, 18),
    tube(0.021, 0.021, 0.03, T.metal, [0, 0.005, 0], undefined, 18),
    tube(0.016, 0.017, 0.045, T.vivid, [0, 0.04, 0], undefined, 16),
    ball(0.016, T.vivid, [0.003, 0.063, 0], [1, 0.9, 1]),
  ],
  comb: [
    box([0.21, 0.032, 0.012], T.deep, [0, 0.03, 0], undefined, 0.005),
    ...Array.from({ length: 13 }, (_, i): Part => box([0.007, 0.06, 0.01], T.deep, [-0.096 + i * 0.016, -0.015, 0])),
  ],
  perfume: [
    box([0.11, 0.12, 0.065], T.mid, [0, -0.025, 0], undefined, 0.024),
    tube(0.012, 0.012, 0.02, T.metal, [0, 0.043, 0]),
    box([0.045, 0.04, 0.045], T.deep, [0, 0.07, 0], undefined, 0.01),
    box([0.06, 0.03, 0.004], T.pale, [0, -0.02, 0.033]),
  ],
  polish: [
    box([0.075, 0.07, 0.075], T.vivid, [0, -0.045, 0], undefined, 0.02),
    tube(0.018, 0.022, 0.09, T.dark, [0, 0.035, 0], undefined, 16),
  ],
  duck: [
    ball(0.07, T.mid, [0, -0.025, 0], [1.25, 0.85, 1], 20),
    ball(0.045, T.mid, [0.045, 0.05, 0], 1, 18),
    cone(0.016, 0.045, T.mid, [0.095, 0.045, 0], [0, 0, -HALF], 10),
    ball(0.007, T.dark, [0.07, 0.065, 0.03]),
    ball(0.007, T.dark, [0.07, 0.065, -0.03]),
    ball(0.035, T.mid, [-0.085, 0.0, 0], [1, 0.6, 0.6]),
  ],
  pencil: [
    tube(0.017, 0.017, 0.19, T.vivid, [-0.01, 0, 0], [0, 0, HALF], 6),
    cone(0.017, 0.04, T.pale, [0.105, 0, 0], [0, 0, -HALF], 6),
    cone(0.006, 0.014, T.dark, [0.12, 0, 0], [0, 0, -HALF], 6),
    tube(0.018, 0.018, 0.018, T.metal, [-0.112, 0, 0], [0, 0, HALF], 12),
    tube(0.017, 0.017, 0.02, T.mid, [-0.13, 0, 0], [0, 0, HALF], 12),
  ],
  brush: [
    tube(0.011, 0.014, 0.15, T.deep, [-0.03, -0.03, 0], [0, 0, 0.9]),
    tube(0.015, 0.012, 0.035, T.metal, [0.045, 0.034, 0], [0, 0, 0.9]),
    cone(0.017, 0.05, T.dark, [0.075, 0.058, 0], [0, 0, -0.67], 12),
    cone(0.012, 0.022, T.vivid, [0.087, 0.068, 0], [0, 0, -0.67], 12),
  ],
  palette: [
    tube(0.1, 0.1, 0.012, T.pale, [0, 0, 0], [HALF, 0, 0], 28),
    tube(0.018, 0.018, 0.014, T.dark, [-0.05, -0.04, 0], [HALF, 0, 0]),
    ball(0.016, T.vivid, [0.04, 0.05, 0.008], [1, 1, 0.5]),
    ball(0.016, T.mid, [-0.02, 0.06, 0.008], [1, 1, 0.5]),
    ball(0.016, T.deep, [0.065, -0.005, 0.008], [1, 1, 0.5]),
    ball(0.016, T.mid, [0.03, -0.055, 0.008], [1, 1, 0.5]),
  ],
  scissors: [
    ring(0.026, 0.008, T.vivid, [-0.075, 0.03, 0]),
    ring(0.026, 0.008, T.vivid, [-0.075, -0.03, 0]),
    box([0.14, 0.018, 0.006], T.metal, [0.03, 0.012, 0.003], [0, 0, -0.22]),
    box([0.14, 0.018, 0.006], T.metal, [0.03, -0.012, -0.003], [0, 0, 0.22]),
    ball(0.01, T.dark, [-0.012, 0, 0]),
  ],
  vase: [
    { shape: { lathe: [[0, -0.1], [0.045, -0.1], [0.065, -0.05], [0.06, 0.0], [0.03, 0.06], [0.034, 0.09], [0.03, 0.09]] }, color: T.pale },
    tube(0.064, 0.066, 0.02, T.vivid, [0, -0.05, 0], undefined, 22),
    ball(0.02, T.mid, [0.02, 0.11, 0]),
    tube(0.004, 0.004, 0.05, T.deep, [0.01, 0.095, 0], [0, 0, -0.3]),
  ],
  tablet: [
    box([0.22, 0.155, 0.012], T.dark, [0, 0.01, 0], undefined, 0.014),
    box([0.196, 0.13, 0.003], T.vivid, [0, 0.01, 0.0065]),
    tube(0.006, 0.006, 0.16, T.pale, [0.04, -0.09, 0.02], [0, 0, HALF + 0.15]),
    cone(0.006, 0.014, T.dark, [0.12, -0.078, 0.02], [0, 0, -HALF + 0.15], 8),
  ],
  plane: [
    tube(0.024, 0.02, 0.2, T.pale, [0, 0, 0], [0, 0, HALF], 16),
    ball(0.024, T.pale, [0.1, 0, 0], [1.4, 1, 1]),
    box([0.06, 0.006, 0.22], T.vivid, [0.005, -0.004, 0], undefined, 0.002),
    box([0.04, 0.05, 0.006], T.mid, [-0.085, 0.03, 0]),
    box([0.03, 0.005, 0.08], T.vivid, [-0.088, 0.0, 0]),
  ],
  backpack: [
    box([0.13, 0.17, 0.085], T.vivid, [0, 0, 0], undefined, 0.035),
    box([0.1, 0.07, 0.03], T.deep, [0, -0.035, 0.045], undefined, 0.014),
    box([0.13, 0.05, 0.09], T.deep, [0, 0.07, 0.002], undefined, 0.025),
    ring(0.022, 0.006, T.dark, [0, 0.1, 0], [0, 0, 0], Math.PI),
  ],
  car: [
    box([0.22, 0.06, 0.1], T.vivid, [0, -0.005, 0], undefined, 0.022),
    box([0.12, 0.05, 0.09], T.mid, [-0.01, 0.045, 0], undefined, 0.02),
    ...([[-0.065, 0.05], [0.07, 0.05], [-0.065, -0.05], [0.07, -0.05]] as const).map(
      ([x, z]): Part => tube(0.026, 0.026, 0.02, T.dark, [x, -0.035, z], [HALF, 0, 0], 16),
    ),
    box([0.012, 0.012, 0.03], T.pale, [0.11, 0.0, 0.03]),
  ],
  pillow: [ring(0.062, 0.032, T.mid, [0, 0, 0], [0, 0, -HALF - 0.55], Math.PI * 1.65)],
  globe: [
    ball(0.07, T.vivid, [0, 0.02, 0], 1, 22),
    ball(0.03, T.mid, [0.03, 0.05, 0.05], [1.2, 0.8, 0.5]),
    ball(0.025, T.mid, [-0.04, 0.0, 0.055], [1, 1.1, 0.5]),
    ring(0.082, 0.005, T.metal, [0, 0.02, 0], [0, HALF, 0.4], Math.PI * 1.2),
    tube(0.008, 0.012, 0.05, T.metal, [0, -0.07, 0]),
    tube(0.045, 0.05, 0.012, T.deep, [0, -0.095, 0], undefined, 20),
  ],
  suitcase: [
    box([0.18, 0.13, 0.075], T.deep, [0, -0.01, 0], undefined, 0.016),
    ring(0.03, 0.008, T.dark, [0, 0.055, 0], [0, 0, 0], Math.PI),
    box([0.014, 0.132, 0.078], T.mid, [-0.05, -0.01, 0]),
    box([0.014, 0.132, 0.078], T.mid, [0.05, -0.01, 0]),
    ball(0.011, T.dark, [-0.07, -0.08, 0.025]),
    ball(0.011, T.dark, [0.07, -0.08, 0.025]),
  ],
  plant: [
    tube(0.052, 0.04, 0.075, T.pale, [0, -0.06, 0], undefined, 18),
    tube(0.048, 0.048, 0.006, T.dark, [0, -0.024, 0], undefined, 18),
    ...[0, 1.3, 2.6, 3.9, 5.2].map(
      (angle, i): Part => ({
        shape: { sphere: 0.04, segments: 12 },
        color: i % 2 ? T.mid : T.vivid,
        at: [Math.cos(angle) * 0.028, 0.035 + (i % 2) * 0.02, Math.sin(angle) * 0.028],
        turn: [Math.sin(angle) * 0.5, 0, -Math.cos(angle) * 0.5],
        size: [0.45, 1.5, 0.22],
      }),
    ),
  ],
  candle: [
    tube(0.042, 0.042, 0.11, T.pale, [0, -0.03, 0], undefined, 20),
    tube(0.06, 0.062, 0.012, T.deep, [0, -0.09, 0], undefined, 20),
    tube(0.003, 0.003, 0.016, T.dark, [0, 0.032, 0]),
    ball(0.014, T.mid, [0, 0.048, 0], 1, 12),
    cone(0.014, 0.03, T.mid, [0, 0.068, 0], undefined, 12),
  ],
  boxes: [
    box([0.11, 0.08, 0.1], T.deep, [-0.02, -0.05, 0], undefined, 0.01),
    box([0.085, 0.065, 0.08], T.mid, [0.0, 0.022, 0.0], [0, 0.3, 0], 0.01),
    box([0.06, 0.048, 0.06], T.pale, [0.015, 0.078, 0.0], [0, -0.25, 0], 0.008),
  ],
  cake: [
    tube(0.085, 0.085, 0.055, T.pale, [0, -0.045, 0], undefined, 24),
    tube(0.058, 0.058, 0.045, T.mid, [0, 0.005, 0], undefined, 24),
    ring(0.085, 0.009, T.vivid, [0, -0.018, 0], [HALF, 0, 0]),
    tube(0.005, 0.005, 0.03, T.deep, [0, 0.043, 0]),
    ball(0.008, T.mid, [0, 0.064, 0]),
  ],
  tree: [
    tube(0.014, 0.016, 0.045, T.dark, [0, -0.095, 0]),
    cone(0.075, 0.08, T.deep, [0, -0.045, 0], undefined, 16),
    cone(0.06, 0.07, T.vivid, [0, 0.0, 0], undefined, 16),
    cone(0.044, 0.06, T.deep, [0, 0.045, 0], undefined, 16),
  ],
  mountain: [
    cone(0.1, 0.15, T.deep, [0, -0.02, 0], undefined, 5),
    cone(0.037, 0.055, T.pale, [0, 0.0275, 0], undefined, 5),
    cone(0.06, 0.09, T.vivid, [0.085, -0.05, 0.02], [0, 0.4, 0], 5),
  ],
  tent: [
    cone(0.11, 0.13, T.mid, [0, -0.02, 0], [0, Math.PI / 4, 0], 4),
    { shape: { cone: [0.04, 0.085], segments: 3 }, color: T.deep, at: [0, -0.042, 0.062], size: [1, 1, 0.3] },
    tube(0.004, 0.004, 0.04, T.metal, [0, 0.06, 0]),
  ],
  can: [
    tube(0.05, 0.055, 0.085, T.vivid, [-0.02, -0.03, 0], undefined, 20),
    tube(0.008, 0.012, 0.12, T.vivid, [0.06, 0.0, 0], [0, 0, -0.95]),
    tube(0.02, 0.012, 0.016, T.deep, [0.11, 0.036, 0], [0, 0, -0.95]),
    ring(0.035, 0.008, T.deep, [-0.03, 0.03, 0], [0, 0, 0], Math.PI),
  ],
  buoy: [
    ring(0.062, 0.024, T.pale, [0, 0, 0]),
    ...[0, 1, 2, 3].map((i): Part => ring(0.062, 0.0245, T.vivid, [0, 0, 0], [0, 0, (i * Math.PI) / 2], 0.55)),
  ],
  star: [{ shape: { star: [0.095, 0.042, 0.025] }, color: T.mid, turn: [0, 0, 0] }],
  sponge: [
    box([0.15, 0.06, 0.095], T.mid, [0, -0.012, 0], undefined, 0.02),
    box([0.15, 0.022, 0.095], T.deep, [0, 0.03, 0], undefined, 0.008),
    ball(0.016, T.pale, [0.05, 0.055, 0.02]),
    ball(0.011, T.pale, [0.07, 0.068, -0.01]),
    ball(0.009, T.pale, [0.03, 0.07, -0.02]),
  ],
  flag: [
    tube(0.006, 0.006, 0.23, T.metal, [-0.07, -0.01, 0]),
    ...Array.from({ length: 6 }, (_, i): Part =>
      box([0.042, 0.042, 0.005], (i + Math.floor(i / 3)) % 2 ? T.pale : T.dark, [-0.042 + (i % 3) * 0.042, 0.075 - Math.floor(i / 3) * 0.042, 0]),
    ),
  ],
  wrench: [
    box([0.15, 0.024, 0.012], T.metal, [0, 0, 0], [0, 0, 0.6]),
    ring(0.028, 0.011, T.metal, [0.072, 0.052, 0], [0, 0, 0.6 + 0.9], Math.PI * 1.45),
    ring(0.022, 0.01, T.metal, [-0.07, -0.048, 0]),
  ],
  key: [
    ring(0.032, 0.01, T.mid, [-0.07, 0, 0]),
    box([0.12, 0.018, 0.009], T.metal, [0.02, 0, 0]),
    box([0.014, 0.026, 0.009], T.metal, [0.06, -0.018, 0]),
    box([0.014, 0.018, 0.009], T.metal, [0.035, -0.014, 0]),
  ],
});

const lists = new Map<LookName, Record<PropKind, Array<Part | Group>>>();
const cache = new Map<string, BufferGeometry>();

function partsOf(kind: PropKind, look: LookName): Array<Part | Group> {
  let list = lists.get(look);
  if (!list) {
    list = propsIn(wrapColors(look));
    lists.set(look, list);
  }
  return list[kind];
}

/** Geometry for one prop kind in a look's colors. Shared and kept for the life of the page (props are small). */
export function propGeometry(kind: PropKind, look: LookName = currentLook()): BufferGeometry {
  const key = `${look}:${kind}`;
  let geometry = cache.get(key);
  if (!geometry) {
    geometry = buildParts(partsOf(kind, look));
    cache.set(key, geometry);
  }
  return geometry;
}

/** For tests and the dev page: every prop has parts. */
export function propPartCount(kind: PropKind): number {
  return partsOf(kind, currentLook()).length;
}
