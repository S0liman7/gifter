import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  IcosahedronGeometry,
  LatheGeometry,
  Matrix4,
  OctahedronGeometry,
  Quaternion,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  Euler,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * A tiny vocabulary of simple shapes. Every 3D object on the box (bows, charms, the
 * little interest objects) is a list of these parts, merged into one geometry with
 * vertex colors, so each object costs one draw call.
 */

export type Vec3 = readonly [number, number, number];

export type Shape3D =
  | { box: Vec3; round?: number }
  | { sphere: number; segments?: number; hemisphere?: boolean }
  | { cylinder: readonly [top: number, bottom: number, height: number]; segments?: number }
  | { cone: readonly [radius: number, height: number]; segments?: number }
  | { torus: readonly [radius: number, tube: number]; arc?: number }
  | { ico: number; detail?: number }
  | { octa: number }
  | { lathe: ReadonlyArray<readonly [number, number]>; segments?: number }
  | { star: readonly [outer: number, inner: number, depth: number]; points?: number }
  | { ribbon: ReadonlyArray<Vec3>; width: number; thickness: number; closed?: boolean };

export type Part = {
  shape: Shape3D;
  color: string;
  /** Position. */
  at?: Vec3;
  /** Rotation in radians (XYZ order). */
  turn?: Vec3;
  /** Scale, one number or per axis. */
  size?: number | Vec3;
  /** Points the shape's Y axis along this direction (used for patches on a ball). */
  align?: Vec3;
};

export type Group = { parts: Array<Part | Group>; at?: Vec3; turn?: Vec3; size?: number | Vec3 };

function shapeGeometry(shape: Shape3D): BufferGeometry {
  if ("box" in shape) {
    const [w, h, d] = shape.box;
    return shape.round ? new RoundedBoxGeometry(w, h, d, 2, shape.round) : new BoxGeometry(w, h, d);
  }
  if ("sphere" in shape) {
    const segments = shape.segments ?? 16;
    return shape.hemisphere
      ? new SphereGeometry(shape.sphere, segments, Math.ceil(segments / 2), 0, Math.PI * 2, 0, Math.PI / 2)
      : new SphereGeometry(shape.sphere, segments, Math.ceil(segments * 0.75));
  }
  if ("cylinder" in shape) {
    const [top, bottom, height] = shape.cylinder;
    return new CylinderGeometry(top, bottom, height, shape.segments ?? 18);
  }
  if ("cone" in shape) return new ConeGeometry(shape.cone[0], shape.cone[1], shape.segments ?? 18);
  if ("torus" in shape) {
    const [radius, tube] = shape.torus;
    return new TorusGeometry(radius, tube, 8, 28, shape.arc ?? Math.PI * 2);
  }
  if ("ico" in shape) return new IcosahedronGeometry(shape.ico, shape.detail ?? 1);
  if ("octa" in shape) return new OctahedronGeometry(shape.octa, 0);
  if ("lathe" in shape) {
    return new LatheGeometry(
      shape.lathe.map(([x, y]) => new Vector2(x, y)),
      shape.segments ?? 22,
    );
  }
  if ("star" in shape) {
    const [outer, inner, depth] = shape.star;
    const points = shape.points ?? 5;
    const outline = new Shape();
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) outline.moveTo(x, y);
      else outline.lineTo(x, y);
    }
    outline.closePath();
    const geometry = new ExtrudeGeometry(outline, {
      depth,
      bevelEnabled: true,
      bevelSize: depth * 0.3,
      bevelThickness: depth * 0.3,
      bevelSegments: 1,
    });
    geometry.translate(0, 0, -depth / 2);
    return geometry;
  }
  return ribbonGeometry(shape.ribbon, shape.width, shape.thickness, shape.closed ?? false);
}

/** A flat ribbon (a thin rectangle) swept along a smooth curve through the points. */
export function ribbonGeometry(points: ReadonlyArray<Vec3>, width: number, thickness: number, closed: boolean): BufferGeometry {
  const curve = new CatmullRomCurve3(
    points.map(([x, y, z]) => new Vector3(x, y, z)),
    closed,
    "centripetal",
  );
  const outline = new Shape();
  outline.moveTo(-thickness / 2, -width / 2);
  outline.lineTo(thickness / 2, -width / 2);
  outline.lineTo(thickness / 2, width / 2);
  outline.lineTo(-thickness / 2, width / 2);
  outline.closePath();
  return new ExtrudeGeometry(outline, { steps: closed ? 44 : 26, bevelEnabled: false, extrudePath: curve });
}

const UP = new Vector3(0, 1, 0);

function matrixOf(at?: Vec3, turn?: Vec3, size?: number | Vec3, align?: Vec3): Matrix4 {
  const quaternion = new Quaternion();
  if (align) quaternion.setFromUnitVectors(UP, new Vector3(...align).normalize());
  else if (turn) quaternion.setFromEuler(new Euler(...turn));
  const scale = typeof size === "number" ? new Vector3(size, size, size) : new Vector3(...(size ?? [1, 1, 1]));
  return new Matrix4().compose(new Vector3(...(at ?? [0, 0, 0])), quaternion, scale);
}

function paint(geometry: BufferGeometry, color: string): BufferGeometry {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  if (flat !== geometry) geometry.dispose();
  const value = new Color(color);
  const count = flat.attributes.position!.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = value.r;
    colors[i * 3 + 1] = value.g;
    colors[i * 3 + 2] = value.b;
  }
  flat.setAttribute("color", new Float32BufferAttribute(colors, 3));
  // Keep only what every part has, so they can be merged.
  for (const name of Object.keys(flat.attributes)) {
    if (!["position", "normal", "color"].includes(name)) flat.deleteAttribute(name);
  }
  return flat;
}

function collect(node: Part | Group, parent: Matrix4, out: BufferGeometry[]) {
  if ("parts" in node) {
    const matrix = parent.clone().multiply(matrixOf(node.at, node.turn, node.size));
    for (const child of node.parts) collect(child, matrix, out);
    return;
  }
  const geometry = shapeGeometry(node.shape);
  geometry.applyMatrix4(parent.clone().multiply(matrixOf(node.at, node.turn, node.size, node.align)));
  out.push(paint(geometry, node.color));
}

/** Merges parts into one geometry with a `color` attribute. */
export function buildParts(parts: Array<Part | Group>): BufferGeometry {
  const pieces: BufferGeometry[] = [];
  const root = new Matrix4();
  for (const part of parts) collect(part, root, pieces);
  const merged = mergeGeometries(pieces, false);
  for (const piece of pieces) piece.dispose();
  if (!merged) throw new Error("Could not merge 3D parts");
  merged.computeBoundingSphere();
  return merged;
}
