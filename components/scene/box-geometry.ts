import { BufferGeometry, Float32BufferAttribute, Path, Shape, ShapeGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { WrapColors } from "@/config/site";
import type { BowShape, BoxDims, RibbonSpec } from "@/lib/box3d";
import { buildParts, type Group, type Part, type Vec3 } from "./build";

/**
 * The box itself, in box units (the width is about 1):
 * - the body is open at the top, with a white inside and a rim, so the open box looks real
 * - the lid is a shallow shell that sits over the top of the body
 * - ribbons are thin satin straps around lid and body, split so the lid can lift
 */

export const RADIUS = 0.045;
export const WALL = 0.022;
export const LID_MARGIN = 0.026;
export const RIBBON_THICKNESS = 0.012;
export const BAND_WIDTH = 0.12;
const LID_RIM_INSET = 0.006;

/** Lid height and where it sits, for a given body. */
export function lidLayout(dims: BoxDims) {
  const height = Math.min(0.2, dims.height * 0.3);
  const width = dims.width + LID_MARGIN * 2;
  const depth = dims.depth + LID_MARGIN * 2;
  // The lid covers the top 80% of its height of the body.
  const centerY = dims.height / 2 + height * 0.2 - height / 2;
  return { height, width, depth, centerY, top: dims.height / 2 + height * 0.2, bottom: dims.height / 2 - height * 0.8 };
}

/**
 * A rounded box with one face left out and UVs scaled to real size, so the paper pattern
 * keeps square motifs whatever the box proportions. `tile` is the size of one pattern repeat.
 * The open side has a straight edge, like folded card: the box is built one radius taller
 * and the rounding on the open side is folded flat into a thin lip.
 */
export function paperShell(width: number, height: number, depth: number, tile: number, open: "top" | "bottom"): BufferGeometry {
  const box = new RoundedBoxGeometry(width, height + RADIUS, depth, 3, RADIUS);
  const edge = height / 2;
  box.translate(0, open === "top" ? RADIUS / 2 : -RADIUS / 2, 0);
  {
    const array = box.attributes.position!.array as Float32Array;
    for (let i = 1; i < array.length; i += 3) {
      if (open === "top" && array[i]! > edge) array[i] = edge;
      if (open === "bottom" && array[i]! < -edge) array[i] = -edge;
    }
  }
  const position = box.attributes.position!.array as Float32Array;
  const normal = box.attributes.normal!.array as Float32Array;
  const uv = box.attributes.uv!.array as Float32Array;
  const perFace = position.length / 3 / 6;
  // Face order: +x, -x, +y, -y, +z, -z. Real width and height of each face's UV square.
  const tall = height + RADIUS;
  const faceSize: Array<[number, number]> = [
    [depth, tall],
    [depth, tall],
    [width, depth],
    [width, depth],
    [width, tall],
    [width, tall],
  ];
  const skip = open === "top" ? 2 : 3;
  const keep = perFace * 5;
  const outPosition = new Float32Array(keep * 3);
  const outNormal = new Float32Array(keep * 3);
  const outUv = new Float32Array(keep * 2);
  let cursor = 0;
  for (let face = 0; face < 6; face++) {
    if (face === skip) continue;
    const [u, v] = faceSize[face]!;
    for (let i = face * perFace; i < (face + 1) * perFace; i++) {
      outPosition.set(position.subarray(i * 3, i * 3 + 3), cursor * 3);
      outNormal.set(normal.subarray(i * 3, i * 3 + 3), cursor * 3);
      outUv[cursor * 2] = (uv[i * 2]! * u) / tile;
      outUv[cursor * 2 + 1] = (uv[i * 2 + 1]! * v) / tile;
      cursor++;
    }
  }
  box.dispose();
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(outPosition, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(outNormal, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(outUv, 2));
  geometry.computeBoundingSphere();
  return geometry;
}

function roundedRect(shape: Shape | Path, width: number, depth: number, radius: number) {
  const x = -width / 2;
  const y = -depth / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + depth - radius);
  shape.quadraticCurveTo(x + width, y + depth, x + width - radius, y + depth);
  shape.lineTo(x + radius, y + depth);
  shape.quadraticCurveTo(x, y + depth, x, y + depth - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
}

/** Flat ring between the outer wall and the inner wall (the cut edge of the card). */
function rim(width: number, depth: number, wall: number): BufferGeometry {
  const outline = new Shape();
  roundedRect(outline, width, depth, RADIUS);
  const hole = new Path();
  roundedRect(hole, width - wall * 2, depth - wall * 2, RADIUS * 0.6);
  outline.holes.push(hole);
  const geometry = new ShapeGeometry(outline, 4);
  return geometry.toNonIndexed();
}

function stripUv(geometry: BufferGeometry): BufferGeometry {
  geometry.deleteAttribute("uv");
  return geometry;
}

/** The white inside of the body (inner walls, floor and rim). Drawn double-sided. */
export function bodyInside(dims: BoxDims): BufferGeometry {
  const inner = new RoundedBoxGeometry(dims.width - WALL * 2, dims.height - WALL, dims.depth - WALL * 2, 2, RADIUS * 0.6);
  inner.translate(0, WALL / 2, 0);
  const ring = rim(dims.width, dims.depth, WALL);
  ring.rotateX(-Math.PI / 2);
  ring.translate(0, dims.height / 2 + 0.0015, 0);
  const merged = mergeGeometries([stripUv(inner), stripUv(ring)]);
  inner.dispose();
  ring.dispose();
  if (!merged) throw new Error("Could not build the inside of the box");
  return merged;
}

/** The inside of the lid, seen when it flies off. Built around the lid's own center. */
export function lidInside(dims: BoxDims): BufferGeometry {
  const lid = lidLayout(dims);
  const inner = new RoundedBoxGeometry(lid.width - WALL * 2, lid.height - WALL, lid.depth - WALL * 2, 2, RADIUS * 0.6);
  inner.translate(0, -WALL / 2, 0);
  // Set back from the outer wall, so it never shows as a pale line around a closed dark box.
  const ring = rim(lid.width - LID_RIM_INSET * 2, lid.depth - LID_RIM_INSET * 2, WALL - LID_RIM_INSET);
  ring.rotateX(Math.PI / 2);
  ring.translate(0, -lid.height / 2 - 0.0015, 0);
  const merged = mergeGeometries([stripUv(inner), stripUv(ring)]);
  inner.dispose();
  ring.dispose();
  if (!merged) throw new Error("Could not build the inside of the lid");
  return merged;
}

/* --------------------------------- ribbons --------------------------------- */

type Band = { axis: "x" | "z"; offset: number; stripe: boolean };

/** Where the ribbon bands go for a number of layers (1 to 5). */
export function bandsFor(layers: number): Band[] {
  const single = (axis: "x" | "z", stripe: boolean): Band[] => [{ axis, offset: 0, stripe }];
  const double = (axis: "x" | "z", stripe: boolean): Band[] => [
    { axis, offset: BAND_WIDTH * 0.7, stripe },
    { axis, offset: -BAND_WIDTH * 0.7, stripe },
  ];
  switch (layers) {
    case 1:
      return single("x", false);
    case 2:
      return [...single("x", false), ...single("z", false)];
    case 3:
      return [...single("x", true), ...single("z", true)];
    case 4:
      return [...double("x", false), ...double("z", false)];
    default:
      return [...double("x", true), ...double("z", true)];
  }
}

function slab(size: Vec3, at: Vec3, color: string): Part {
  return { shape: { box: size }, at, color };
}

/**
 * Ribbon straps for the lid (in lid coordinates) or the body. Bands along "x" run over the
 * top from front to back; bands along "z" run from side to side. The body's straps reach up
 * inside the lid's rim, so a lifted lid never shows a gap.
 */
export function ribbonParts(dims: BoxDims, layers: number, part: "lid" | "body", color: string, accent: string): Part[] {
  const e = RIBBON_THICKNESS;
  const lid = lidLayout(dims);
  const parts: Part[] = [];
  bandsFor(layers).forEach((band) => {
    // Bands in the second direction sit a hair higher, so crossings never flicker.
    const lift = band.axis === "z" ? e * 0.7 : 0;
    const stripeWidth = BAND_WIDTH * 0.2;
    if (part === "lid") {
      const top = lid.height / 2 + e / 2 + lift;
      if (band.axis === "x") {
        const x = band.offset;
        parts.push(slab([BAND_WIDTH, e, lid.depth + e * 2], [x, top, 0], color));
        parts.push(slab([BAND_WIDTH, lid.height + e, e], [x, e / 2, lid.depth / 2 + e / 2], color));
        parts.push(slab([BAND_WIDTH, lid.height + e, e], [x, e / 2, -lid.depth / 2 - e / 2], color));
        if (band.stripe) {
          parts.push(slab([stripeWidth, e, lid.depth + e * 2.4], [x, top + e * 0.55, 0], accent));
          parts.push(slab([stripeWidth, lid.height + e, e], [x, e / 2, lid.depth / 2 + e * 1.05], accent));
        }
      } else {
        const z = band.offset;
        parts.push(slab([lid.width + e * 2, e, BAND_WIDTH], [0, top, z], color));
        parts.push(slab([e, lid.height + e, BAND_WIDTH], [lid.width / 2 + e / 2, e / 2, z], color));
        parts.push(slab([e, lid.height + e, BAND_WIDTH], [-lid.width / 2 - e / 2, e / 2, z], color));
        if (band.stripe) {
          parts.push(slab([lid.width + e * 2.4, e, stripeWidth], [0, top + e * 0.55, z], accent));
          parts.push(slab([e, lid.height + e, stripeWidth], [lid.width / 2 + e * 1.05, e / 2, z], accent));
        }
      }
    } else {
      // From the bottom edge to a little way up inside the lid.
      const bottom = -dims.height / 2;
      const topY = lid.bottom + 0.07;
      const length = topY - bottom;
      const middle = (topY + bottom) / 2;
      if (band.axis === "x") {
        const x = band.offset;
        parts.push(slab([BAND_WIDTH, length, e], [x, middle, dims.depth / 2 + e / 2], color));
        parts.push(slab([BAND_WIDTH, length, e], [x, middle, -dims.depth / 2 - e / 2], color));
        if (band.stripe) parts.push(slab([stripeWidth, length, e], [x, middle, dims.depth / 2 + e * 1.05], accent));
      } else {
        const z = band.offset;
        parts.push(slab([e, length, BAND_WIDTH], [dims.width / 2 + e / 2, middle, z], color));
        parts.push(slab([e, length, BAND_WIDTH], [-dims.width / 2 - e / 2, middle, z], color));
        if (band.stripe) parts.push(slab([e, length, stripeWidth], [dims.width / 2 + e * 1.05, middle, z], accent));
      }
    }
  });
  return parts;
}

export function ribbonGeometryFor(dims: BoxDims, layers: number, part: "lid" | "body", color: string, accent: string) {
  return buildParts(ribbonParts(dims, layers, part, color, accent));
}

/* ---------------------------------- bows ----------------------------------- */

const LOOP_WIDTH = 0.1;
const LOOP_THICKNESS = 0.011;

/** A ribbon loop leaving the knot to the right (+x) and coming back. */
function loop(length: number, height: number, color: string, extra: Omit<Part, "shape" | "color"> = {}, width = LOOP_WIDTH): Part {
  const points: Vec3[] = [
    [0, 0, 0],
    [length * 0.3, height * 0.78, 0],
    [length * 0.78, height, 0],
    [length, height * 0.56, 0],
    [length * 0.82, height * 0.1, 0],
    [length * 0.36, height * 0.0, 0],
  ];
  return { shape: { ribbon: points, width, thickness: LOOP_THICKNESS, closed: true }, color, ...extra };
}

function mirrored(part: Part): Part {
  const shape = part.shape;
  if (!("ribbon" in shape)) return part;
  return {
    ...part,
    shape: { ...shape, ribbon: shape.ribbon.map(([x, y, z]) => [-x, y, z] as Vec3) },
    turn: part.turn ? [part.turn[0], -part.turn[1], -part.turn[2]] : undefined,
  };
}

function pair(part: Part): Part[] {
  return [part, mirrored(part)];
}

/** A tail lying on the lid, running toward the front and hanging over the edge. */
function tail(side: 1 | -1, frontZ: number, color: string, length = 1, width = 0.075): Part {
  const reach = Math.min(frontZ - 0.02, 0.36 * length);
  const points: Vec3[] = [
    [0, 0.006, 0.01],
    [side * 0.05, 0.008, reach * 0.35],
    [side * 0.09, 0.004, reach * 0.7],
    [side * 0.12, 0.002, reach],
  ];
  return { shape: { ribbon: points, width, thickness: 0.009 }, color };
}

function knot(color: string, size = 1): Part {
  return { shape: { sphere: 0.045 * size, segments: 14 }, size: [1.25 * size, 0.8 * size, 1.05 * size], at: [0, 0.02, 0], color };
}

/**
 * One bow per occasion, around the knot at (0, 0, 0) on top of the lid. `frontZ` is the
 * distance from the knot to the lid's front edge, `drop` the height of the lid side (for
 * charms that hang over the edge).
 */
export function bowParts(shape: BowShape, color: string, frontZ: number, drop: number, C: WrapColors): Array<Part | Group> {
  // Charms, cords and centers: a second color that shows on the ribbon.
  const charm = color === C.mid ? C.deep : C.mid;
  const center = color === C.pale ? C.mid : C.pale;
  switch (shape) {
    case "birthday":
      return [
        ...pair(loop(0.27, 0.21, color, { turn: [0, 0.32, 0.16] })),
        tail(1, frontZ, color),
        tail(-1, frontZ, color),
        knot(color),
      ];
    case "graduation": {
      const cord: Vec3[] = [
        [0.02, 0.02, 0.02],
        [0.09, 0.0, frontZ * 0.6],
        [0.12, -0.005, frontZ + 0.01],
        [0.13, -drop * 0.55, frontZ + 0.025],
      ];
      return [
        ...pair(loop(0.22, 0.13, color, { turn: [0, 0.25, 0.05] })),
        knot(color),
        { shape: { ribbon: cord, width: 0.014, thickness: 0.01 }, color: charm },
        { shape: { cylinder: [0.016, 0.016, 0.022] }, at: [0.13, -drop * 0.55 - 0.012, frontZ + 0.03], color: charm },
        { shape: { cone: [0.03, 0.09], segments: 10 }, at: [0.13, -drop * 0.55 - 0.06, frontZ + 0.03], turn: [Math.PI, 0, 0], color: charm },
      ];
    }
    case "wedding":
      return [
        ...pair(loop(0.27, 0.22, color, { turn: [0, 0.45, 0.2] })),
        ...pair(loop(0.17, 0.14, color, { turn: [0, -0.5, 0.55] })),
        tail(1, frontZ, color, 1.15, 0.06),
        tail(-1, frontZ, color, 1.15, 0.06),
        knot(color, 1.05),
        { shape: { sphere: 0.03, segments: 14 }, at: [0, 0.055, 0.012], color: charm },
      ];
    case "new-home": {
      const twine = 0.045;
      const keyAt: Vec3 = [0.06, -drop * 0.5 - 0.05, frontZ + 0.03];
      const cord: Vec3[] = [
        [0.0, 0.02, 0.02],
        [0.03, 0.005, frontZ * 0.6],
        [0.05, -0.004, frontZ + 0.01],
        [0.06, -drop * 0.5, frontZ + 0.028],
      ];
      return [
        ...pair(loop(0.2, 0.15, color, { turn: [0, 0.3, 0.15] }, twine)),
        knot(color, 0.75),
        { shape: { ribbon: cord, width: 0.01, thickness: 0.008 }, color },
        {
          parts: [
            { shape: { torus: [0.026, 0.008] }, color: charm },
            { shape: { box: [0.016, 0.085, 0.01] }, at: [0, -0.068, 0], color: charm },
            { shape: { box: [0.024, 0.012, 0.01] }, at: [0.016, -0.09, 0], color: charm },
            { shape: { box: [0.018, 0.012, 0.01] }, at: [0.013, -0.068, 0], color: charm },
          ],
          at: keyAt,
        },
      ];
    }
    case "thank-you": {
      const petals: Part[] = Array.from({ length: 10 }, (_, i) =>
        loop(0.16, 0.1, color, { turn: [0, (i / 10) * Math.PI * 2, 0.5] }, 0.07),
      );
      return [
        ...petals,
        tail(1, frontZ, color, 0.8, 0.06),
        tail(-1, frontZ, color, 0.8, 0.06),
        { shape: { sphere: 0.065, segments: 16 }, size: [1, 0.55, 1], at: [0, 0.045, 0], color: center },
        { shape: { sphere: 0.03, segments: 12 }, at: [0, 0.078, 0], color },
      ];
    }
    case "just-because": {
      const curls: Part[] = Array.from({ length: 6 }, (_, i) => {
        const points: Vec3[] = Array.from({ length: 18 }, (_, step) => {
          const t = step / 17;
          const out = 0.03 + 0.26 * t;
          const angle = t * Math.PI * 4.5;
          return [out, 0.02 + 0.06 * Math.sin(t * Math.PI) - 0.07 * t * t + 0.03 * Math.sin(angle), 0.03 * Math.cos(angle)];
        });
        return {
          shape: { ribbon: points, width: 0.028, thickness: 0.006 },
          turn: [0, (i / 6) * Math.PI * 2 + 0.3, 0.15],
          color,
        };
      });
      return [...curls, knot(color, 0.85)];
    }
    case "plain":
      return [
        ...pair(loop(0.25, 0.18, color, { turn: [0, 0.34, 0.14] })),
        ...pair(loop(0.2, 0.15, color, { turn: [0, -0.5, 0.42] })),
        tail(1, frontZ, color, 0.85),
        tail(-1, frontZ, color, 0.85),
        knot(color),
      ];
  }
}

/** Needles along one side of a sprig, and how long the whole sprig is. */
const SPRIG_NEEDLES = 15;
const SPRIG_LENGTH = 0.47;

/** One evergreen sprig lying on the lid, from the knot along +x: a twig thick with short needles. */
function sprig(color: string, turn: Vec3, length = SPRIG_LENGTH): Group {
  // The twig lifts a little toward its tip.
  const rise = (t: number) => 0.012 + 0.05 * t * t;
  const parts: Part[] = [
    { shape: { ribbon: [[0, 0.012, 0], [length * 0.5, rise(0.5), 0], [length * 0.97, rise(0.97), 0]], width: 0.009, thickness: 0.008 }, color },
  ];
  for (let i = 0; i < SPRIG_NEEDLES; i++) {
    const t = (i + 0.8) / SPRIG_NEEDLES;
    // Longest near the bow, short at the tip, and never quite the same twice.
    const size = 0.1 * (1 - 0.55 * t) * (i % 3 === 1 ? 0.86 : 1);
    for (const [side, up] of [[0.92, 0.14], [-0.92, 0.14], [0.34, 0.5], [-0.34, 0.5]] as const) {
      const direction: Vec3 = [1, up, side];
      const norm = Math.hypot(...direction);
      parts.push({
        shape: { cone: [0.0068, size], segments: 3 },
        at: [length * (0.06 + 0.9 * t) + (direction[0] / norm) * size * 0.5, rise(t) + (direction[1] / norm) * size * 0.5, (direction[2] / norm) * size * 0.5],
        align: direction,
        color,
      });
    }
  }
  return { parts, turn };
}

/** Two sprigs toward the front corners and a cluster of white berries, tucked under the bow (looks with `sprig: true`). */
export function sprigParts(color: string, berry: string): Array<Part | Group> {
  const berryAt = (at: Vec3, radius: number): Part => ({ shape: { sphere: radius, segments: 10 }, at, color: berry });
  return [
    sprig(color, [0, -0.52, 0]),
    sprig(color, [0, Math.PI + 0.6, 0], SPRIG_LENGTH * 0.9),
    berryAt([0.118, 0.034, 0.112], 0.024),
    berryAt([0.16, 0.032, 0.104], 0.02),
    berryAt([0.136, 0.064, 0.1], 0.019),
  ];
}

export function bowGeometryFor(ribbon: Pick<RibbonSpec, "bow" | "color" | "sprig">, dims: BoxDims, colors: WrapColors) {
  const lid = lidLayout(dims);
  const parts = bowParts(ribbon.bow, ribbon.color, lid.depth / 2, lid.height, colors);
  return buildParts(ribbon.sprig ? [...sprigParts(ribbon.sprig, colors.pale), ...parts] : parts);
}
