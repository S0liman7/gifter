"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BufferGeometry, Color, Float32BufferAttribute, InstancedMesh, Object3D, PlaneGeometry, Vector3 } from "three";
import { materials } from "./materials";

/**
 * Paper confetti and curls of ribbon in the wrapping colors: one instanced mesh (one draw call)
 * for the scraps and one for the curls. Pieces live in page space (pixels), so they fly over the
 * page even as the box moves away.
 */

type Kind = {
  count: number;
  /** Seconds, and size as a share of the box: shortest/smallest and how much more at most. */
  life: [number, number];
  size: [number, number];
  /** Upward throw, air drag and tumbling. */
  lift: [number, number];
  drag: number;
  spin: number;
  /** Curls start wound up and spring open in the air. */
  unwinds: boolean;
  geometry: () => BufferGeometry;
};

const SCRAPS: Kind = {
  count: 150,
  life: [1.3, 0.9],
  size: [0.055, 0.045],
  lift: [3.2, 3.4],
  drag: 2.4,
  spin: 14,
  unwinds: false,
  geometry: () => new PlaneGeometry(1, 0.62),
};

const CURLS: Kind = {
  count: 20,
  life: [1.9, 0.9],
  size: [0.2, 0.12],
  lift: [3.6, 2.6],
  drag: 1.9,
  spin: 5,
  unwinds: true,
  geometry: curl,
};

/** A narrow ribbon wound around its own axis, a little looser at one end. */
function curl(): BufferGeometry {
  const turns = 2.5;
  const steps = 40;
  const width = 0.17;
  const positions: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const angle = k * turns * Math.PI * 2;
    const radius = 0.12 + 0.1 * k;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = (k - 0.5) * 1.3;
    positions.push(x, y - width / 2, z, x, y + width / 2, z);
    if (i < steps) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

type Piece = {
  alive: boolean;
  age: number;
  life: number;
  position: Vector3;
  velocity: Vector3;
  rotation: Vector3;
  spin: Vector3;
  size: number;
};

type Burst = { origin: Vector3; scale: number; colors: string[]; amount: number };

const pools = new Set<(burst: Burst) => void>();

/** Starts a burst at `origin` (page pixels). `scale` is the box size in pixels; `amount` 0 to 1. */
export function burstConfetti(origin: Vector3, scale: number, colors: string[], amount = 1) {
  const burst = { origin: origin.clone(), scale, colors, amount };
  pools.forEach((start) => start(burst));
}

export function Confetti() {
  return (
    <>
      <Pool kind={SCRAPS} />
      <Pool kind={CURLS} />
    </>
  );
}

function Pool({ kind }: { kind: Kind }) {
  const { count: COUNT } = kind;
  const mesh = useRef<InstancedMesh>(null);
  const geometry = useMemo(() => kind.geometry(), [kind]);
  const material = materials().confetti;
  const queue = useRef<Burst[]>([]);
  const wake = useRef<(() => void) | null>(null);
  const pieces = useMemo<Piece[]>(
    () =>
      Array.from({ length: COUNT }, () => ({
        alive: false,
        age: 0,
        life: 1,
        position: new Vector3(),
        velocity: new Vector3(),
        rotation: new Vector3(),
        spin: new Vector3(),
        size: 0,
      })),
    [COUNT],
  );
  const dummy = useMemo(() => new Object3D(), []);
  const color = useMemo(() => new Color(), []);
  const gravity = useRef(0);

  useEffect(() => {
    const waiting = queue.current;
    const start = (burst: Burst) => {
      waiting.push(burst);
      wake.current?.();
    };
    pools.add(start);
    return () => {
      pools.delete(start);
      waiting.length = 0;
      geometry.dispose();
    };
  }, [geometry]);

  // Start with every piece hidden and per-piece colors in place, so the shader is ready
  // before the first burst.
  useEffect(() => {
    const instanced = mesh.current;
    if (!instanced) return;
    const white = new Color("#ffffff");
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    for (let i = 0; i < COUNT; i++) {
      instanced.setColorAt(i, white);
      instanced.setMatrixAt(i, dummy.matrix);
    }
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
    instanced.instanceMatrix.needsUpdate = true;
  }, [dummy, COUNT]);

  useFrame((state, rawDelta) => {
    const instanced = mesh.current;
    if (!instanced) return;
    wake.current = state.invalidate;
    const dt = Math.min(rawDelta, 1 / 30);

    while (queue.current.length) {
      const burst = queue.current.shift()!;
      const count = Math.round(COUNT * burst.amount);
      const s = burst.scale;
      gravity.current = s * 9;
      let started = 0;
      for (let i = 0; i < pieces.length && started < count; i++) {
        const piece = pieces[i]!;
        const angle = Math.random() * Math.PI * 2;
        const spread = Math.random();
        piece.alive = true;
        piece.age = 0;
        piece.life = kind.life[0] + Math.random() * kind.life[1];
        piece.position.set(
          burst.origin.x + Math.cos(angle) * s * 0.25 * spread,
          burst.origin.y,
          burst.origin.z + Math.sin(angle) * s * 0.2 * spread,
        );
        piece.velocity.set(
          Math.cos(angle) * s * (0.8 + Math.random() * 2.2),
          s * (kind.lift[0] + Math.random() * kind.lift[1]),
          Math.sin(angle) * s * (0.5 + Math.random() * 1.2),
        );
        piece.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
        piece.spin.set((Math.random() - 0.5) * kind.spin, (Math.random() - 0.5) * kind.spin, (Math.random() - 0.5) * kind.spin * 0.57);
        piece.size = s * (kind.size[0] + Math.random() * kind.size[1]);
        color.set(burst.colors[i % burst.colors.length] ?? "#ffffff");
        instanced.setColorAt(i, color);
        started++;
      }
      if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
    }

    let alive = 0;
    for (let i = 0; i < pieces.length; i++) {
      const piece = pieces[i]!;
      if (piece.alive) {
        piece.age += dt;
        if (piece.age >= piece.life) piece.alive = false;
      }
      if (!piece.alive) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        instanced.setMatrixAt(i, dummy.matrix);
        continue;
      }
      alive++;
      // Paper flutters: strong air drag, gentle gravity.
      piece.velocity.y -= gravity.current * dt;
      piece.velocity.multiplyScalar(Math.exp(-kind.drag * dt));
      piece.position.addScaledVector(piece.velocity, dt);
      piece.rotation.addScaledVector(piece.spin, dt);
      const size = piece.size * (1 - Math.max(0, (piece.age - piece.life * 0.7) / (piece.life * 0.3)));
      dummy.position.copy(piece.position);
      dummy.rotation.set(piece.rotation.x, piece.rotation.y, piece.rotation.z);
      dummy.scale.setScalar(size);
      if (kind.unwinds) {
        // Springs open past its length once, then hangs loose.
        const k = Math.min(1, piece.age / 0.55);
        dummy.scale.y = size * (0.12 + 0.88 * (1 - Math.cos(k * Math.PI * 1.5) * (1 - k)));
      }
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
    if (alive > 0) state.invalidate();
  });

  return <instancedMesh ref={mesh} args={[geometry, material, COUNT]} frustumCulled={false} />;
}
