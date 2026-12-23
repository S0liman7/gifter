"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AdditiveBlending,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Quaternion,
  Sprite,
  SpriteMaterial,
  CylinderGeometry,
  type Texture,
} from "three";
import { specFromAnswers, specColors, type BoxSpec, type PaperSpec, type PropKind } from "@/lib/box3d";
import { wrapColors } from "@/lib/look";
import { revealProgress, stageStartMs, SHAKE_MS } from "@/lib/reveal";
import { pickAnchor, scene, useScene, type AnchorRole, type SceneAnchor } from "@/lib/scene";
import { Spring, SPRINGS } from "@/lib/spring";
import { useAnswers } from "@/lib/stores";
import { useLook } from "@/lib/useLook";
import {
  bodyInside,
  bowGeometryFor,
  lidInside,
  lidLayout,
  paperShell,
  ribbonGeometryFor,
  RIBBON_THICKNESS,
} from "./box-geometry";
import { burstConfetti } from "./Confetti";
import { sceneLight } from "./light";
import { materials, tintMaterials } from "./materials";
import { pointer } from "./pointer";
import { propGeometry } from "./props";
import {
  createGlowTexture,
  createGrainTexture,
  createPaperTexture,
  createShadowTexture,
  createTagCanvas,
  drawTag,
  TAG_ASPECT,
  tagTexture,
} from "./textures";

/** Field of view of the page camera. Small, so the box keeps natural proportions anywhere on screen. */
export const CAMERA_FOV = 22;
const BASE_PITCH = 0.42;
const BASE_YAW = -0.62;
/** Pointer tilt: up to 8 degrees toward the pointer. */
const TILT = (8 * Math.PI) / 180;
/** The waiting box on the home page pops its lid by itself after this long, and then this often (seconds). */
const FIRST_PEEK_S = 2.6;
const PEEK_EVERY_S = 8.5;
const TAG_WIDTH = 0.36;
const TAG_STRING = 0.08;
/** The little objects are drawn a bit larger than their 0.22-unit models. */
const PROP_SCALE = 1.3;

/* --------------------------------- helpers --------------------------------- */

function easeOutBack(t: number, overshoot = 1.25): number {
  const c3 = overshoot + 1;
  const x = Math.min(1, Math.max(0, t)) - 1;
  return 1 + c3 * x * x * x + overshoot * x * x;
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Creates a value once and disposes of it when it is replaced or unmounted. */
function useBuilt<T extends { dispose(): void } | null>(factory: () => T, key: string): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(() => factory(), [key]);
  useEffect(() => () => value?.dispose(), [value]);
  return value;
}

/** Paper material that can be "wrapped on" around the box: `sweep` goes from 0 to 1. */
function paperMaterial(map: Texture, grain: Texture) {
  const sweep = { value: 1 };
  const material = new MeshStandardMaterial({ map, bumpMap: grain, bumpScale: 0.45, roughness: 0.9, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSweep = sweep;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSweepPosition;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSweepPosition = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uSweep;\nvarying vec3 vSweepPosition;")
      .replace(
        "#include <clipping_planes_fragment>",
        "#include <clipping_planes_fragment>\nif (uSweep < 0.9999 && atan(vSweepPosition.x, vSweepPosition.z) * 0.15915494 + 0.5 > uSweep) discard;",
      );
  };
  material.customProgramCacheKey = () => "gifter-paper-sweep";
  return { material, sweep };
}

type PaperLayer = {
  key: string;
  texture: Texture;
  material: MeshStandardMaterial;
  sweep: { value: number };
  spring: Spring;
  body: Mesh;
  lid: Mesh;
  done: boolean;
};

type PropEntry = {
  id: string;
  kind: PropKind;
  mesh: Mesh;
  presence: Spring;
  slot: Spring;
  leaving: boolean;
  seed: number;
};

/* ------------------------------- the gift box ------------------------------ */

export function GiftBox3D() {
  const [own] = useAnswers();
  const source = useScene((state) => state.source);
  const step = useScene((state) => state.step);
  const look = useLook();
  const answers = source ?? own;
  // The home page shows a finished gift even before the first answer; the quiz starts by unwrapping it.
  const dressed = step === null && source === null;
  const spec = useMemo(() => specFromAnswers(answers, { upTo: step ?? undefined, dressed, look }), [answers, step, dressed, look]);
  return <Box spec={spec} />;
}

function Box({ spec }: { spec: BoxSpec }) {
  const { gl, size, invalidate } = useThree();
  const anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());

  const rig = useRef<Group>(null);
  const view = useRef<Group>(null);
  const float = useRef<Group>(null);
  const shell = useRef<Group>(null);
  const lid = useRef<Group>(null);
  const bodyRibbon = useRef<Mesh>(null);
  const lidRibbon = useRef<Mesh>(null);
  const bow = useRef<Mesh>(null);
  const tagPivot = useRef<Group>(null);
  const shadow = useRef<Mesh>(null);
  const glow = useRef<Sprite>(null);
  const innerLight = useRef<PointLight>(null);
  const propsGroup = useRef<Group>(null);

  const { dims, look } = spec;
  const dimsKey = `${dims.width}|${dims.height}|${dims.depth}|${dims.tile}`;
  const lidBox = useMemo(() => lidLayout(dims), [dims]);

  /* ---------------------------- shared resources ---------------------------- */

  const grain = useBuilt(() => createGrainTexture(), "once");
  const shadowTexture = useBuilt(() => createShadowTexture(), look);
  const glowTexture = useBuilt(() => createGlowTexture(), look);
  const { satin, ceramic, inside: insideMaterial, string: stringMaterial } = materials();
  const shadowMaterial = useBuilt(
    () => new MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false, opacity: 0.9 }),
    look,
  );
  const glowMaterial = useBuilt(
    () =>
      // Drawn first and without a depth test, so it shows as a halo around the box and never
      // cuts a hard line across the paper where the flat sprite would pass through the box.
      new SpriteMaterial({
        map: glowTexture,
        blending: AdditiveBlending,
        transparent: false,
        depthTest: false,
        depthWrite: false,
        opacity: 0,
      }),
    look,
  );
  const plane = useBuilt(() => new PlaneGeometry(1, 1), "once");
  const stringGeometry = useBuilt(
    () => new CylinderGeometry(0.0035, 0.0035, TAG_STRING, 6).translate(0, -TAG_STRING / 2, 0),
    "once",
  );

  /* -------------------------------- geometry ------------------------------- */

  const bodyGeometry = useBuilt(() => paperShell(dims.width, dims.height, dims.depth, dims.tile, "top"), dimsKey);
  const lidGeometry = useBuilt(() => paperShell(lidBox.width, lidBox.height, lidBox.depth, dims.tile, "bottom"), dimsKey);
  const bodyInsideGeometry = useBuilt(() => bodyInside(dims), dimsKey);
  const lidInsideGeometry = useBuilt(() => lidInside(dims), dimsKey);

  // A ribbon that is taken off stays until it has shrunk away.
  const [lastRibbon, setLastRibbon] = useState(spec.ribbon);
  if (spec.ribbon && spec.ribbon !== lastRibbon) setLastRibbon(spec.ribbon);
  const ribbon = spec.ribbon ?? lastRibbon;
  const wearsRibbon = Boolean(spec.ribbon);
  const ribbonKey = ribbon ? `${ribbon.color}|${ribbon.accent}|${ribbon.layers}|${dimsKey}` : "";
  const bodyRibbonGeometry = useBuilt(
    () => (ribbon ? ribbonGeometryFor(dims, ribbon.layers, "body", ribbon.color, ribbon.accent) : null),
    ribbonKey,
  );
  const lidRibbonGeometry = useBuilt(
    () => (ribbon ? ribbonGeometryFor(dims, ribbon.layers, "lid", ribbon.color, ribbon.accent) : null),
    ribbonKey,
  );
  const bowKey = ribbon ? `${ribbon.bow}|${ribbon.color}|${ribbon.sprig}|${dimsKey}` : "";
  const bowGeometry = useBuilt(() => (ribbon ? bowGeometryFor(ribbon, dims, wrapColors(look)) : null), bowKey);

  /* ----------------------------------- tag ---------------------------------- */

  const tagCanvases = useMemo(() => ({ front: createTagCanvas(), back: createTagCanvas() }), []);
  const tagFront = useBuilt(() => tagTexture(tagCanvases.front), "once");
  const tagBack = useBuilt(() => tagTexture(tagCanvases.back), "once");
  const tagFrontMaterial = useBuilt(
    () => new MeshStandardMaterial({ map: tagFront, alphaTest: 0.5, roughness: 0.85, metalness: 0 }),
    "once",
  );
  const tagBackMaterial = useBuilt(
    () => new MeshStandardMaterial({ map: tagBack, alphaTest: 0.5, roughness: 0.85, metalness: 0 }),
    "once",
  );
  const tagText = spec.tag?.text ?? "";
  const tagColor = spec.tag?.color ?? "";

  useEffect(() => {
    if (!spec.tag) return;
    const tag = spec.tag;
    const draw = () => {
      drawTag(tagCanvases.front, tag, true);
      drawTag(tagCanvases.back, tag, false);
      tagFront.needsUpdate = true;
      tagBack.needsUpdate = true;
      invalidate();
    };
    draw();
    // Redraw once the site fonts have loaded, so the name uses them.
    let cancelled = false;
    void document.fonts?.ready.then(() => {
      if (!cancelled) draw();
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tagText, tagColor, tagCanvases, tagFront, tagBack, invalidate]);

  /* --------------------------- motion (all springs) -------------------------- */

  const motion = useMemo(
    () => ({
      offX: new Spring(0, SPRINGS.glide),
      offY: new Spring(0, SPRINGS.glide),
      zoom: new Spring(1, SPRINGS.glide),
      fit: new Spring(0, SPRINGS.soft),
      presence: new Spring(0, SPRINGS.soft),
      yaw: new Spring(BASE_YAW, SPRINGS.snappy),
      pitch: new Spring(BASE_PITCH, SPRINGS.snappy),
      spin: new Spring(0, SPRINGS.glide),
      dimW: new Spring(dims.width, SPRINGS.soft),
      dimH: new Spring(dims.height, SPRINGS.soft),
      dimD: new Spring(dims.depth, SPRINGS.soft),
      lift: new Spring(0, SPRINGS.snappy),
      glow: new Spring(0, SPRINGS.snappy),
      hop: new Spring(0, SPRINGS.wobble),
      shake: new Spring(0, SPRINGS.wobble),
      push: new Spring(0, SPRINGS.glide),
      bowOpen: new Spring(0, SPRINGS.soft),
      ribbonOpen: new Spring(0, SPRINGS.soft),
      lidOpen: new Spring(0, SPRINGS.soft),
      ribbonIn: new Spring(0, SPRINGS.soft),
      bowIn: new Spring(0, SPRINGS.soft),
      tagIn: new Spring(0, SPRINGS.soft),
      tagSwing: new Spring(0, { stiffness: 38, damping: 2.6 }),
      // The bow gives a little when the box moves: it leans sideways and its loops bounce.
      bowLean: new Spring(0, SPRINGS.loose),
      bowBounce: new Spring(0, SPRINGS.loose),
      dockPulse: new Spring(0, SPRINGS.wobble),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const memory = useRef({
    anchorEl: null as HTMLElement | null,
    anchorRole: null as AnchorRole | null,
    started: false,
    lastX: 0,
    lastY: 0,
    lastVX: 0,
    shakeAt: Number.NEGATIVE_INFINITY,
    shakeKicks: 0,
    burstFor: 0,
    savedPulse: 0,
    pokeAt: Number.NEGATIVE_INFINITY,
    peekAt: Number.NEGATIVE_INFINITY,
    peekStage: 2,
    nextPeek: FIRST_PEEK_S,
    lidPop: 0,
    statsAt: 0,
    frames: 0,
    elapsed: 0,
    clock: 0,
    camHeight: 0,
  });

  // Each change of the answers gives the box a small hop; the tag swings when its text changes.
  const signature = `${spec.paper.key}|${dimsKey}|${ribbonKey}|${bowKey}|${spec.props.map((p) => p.kind).join(",")}`;
  const firstSignature = useRef(true);
  useEffect(() => {
    if (firstSignature.current) {
      firstSignature.current = false;
      return;
    }
    motion.hop.kick(2.2);
    motion.bowBounce.kick(3.2);
    invalidate();
  }, [signature, motion, invalidate]);

  // The visitor changed the paper: the box turns once while the new paper wraps on.
  const shownLook = useRef(look);
  useEffect(() => {
    tintMaterials(look);
    if (shownLook.current !== look) {
      shownLook.current = look;
      motion.spin.jump(-Math.PI * 2).set(0);
      motion.hop.kick(2.4);
    }
    invalidate();
  }, [look, motion, invalidate]);

  useEffect(() => {
    motion.dimW.set(dims.width);
    motion.dimH.set(dims.height);
    motion.dimD.set(dims.depth);
    invalidate();
  }, [dims, motion, invalidate]);

  const hadTag = useRef(false);
  useEffect(() => {
    if (spec.tag && !hadTag.current) {
      // The tag swings in.
      motion.tagSwing.jump(1.15).set(0);
      motion.tagIn.set(1);
    } else if (spec.tag) {
      motion.tagSwing.kick(1.6);
    } else {
      motion.tagIn.set(0);
    }
    hadTag.current = Boolean(spec.tag);
    invalidate();
  }, [tagText, spec.tag, motion, invalidate]);

  const hadRibbon = useRef(false);
  useEffect(() => {
    motion.ribbonIn.set(wearsRibbon ? 1 : 0);
    if (wearsRibbon && hadRibbon.current) motion.bowIn.jump(0.55);
    motion.bowIn.set(wearsRibbon ? 1 : 0);
    hadRibbon.current = wearsRibbon;
    invalidate();
  }, [bowKey, wearsRibbon, motion, invalidate]);

  /* ------------------------------ paper layers ------------------------------ */

  const layers = useRef<PaperLayer[]>([]);
  const geometryRef = useRef({ body: bodyGeometry, lid: lidGeometry });

  useEffect(() => {
    geometryRef.current = { body: bodyGeometry, lid: lidGeometry };
    for (const layer of layers.current) {
      layer.body.geometry = bodyGeometry;
      layer.lid.geometry = lidGeometry;
    }
    invalidate();
  }, [bodyGeometry, lidGeometry, invalidate]);

  const paper: PaperSpec = spec.paper;
  useEffect(() => {
    const bodyParent = shell.current;
    const lidParent = lid.current;
    if (!bodyParent || !lidParent) return;
    const texture = createPaperTexture(paper, anisotropy);
    const { material, sweep } = paperMaterial(texture, grain);
    const first = layers.current.length === 0;
    const spring = new Spring(first ? 1 : 0, SPRINGS.soft).set(1);
    sweep.value = spring.value;
    const body = new Mesh(geometryRef.current.body, material);
    const lidMesh = new Mesh(geometryRef.current.lid, material);
    // Newer paper sits a hair outside the old one while it wraps on.
    const lift = 1 + layers.current.length * 0.0025;
    body.scale.setScalar(lift);
    lidMesh.scale.setScalar(lift);
    bodyParent.add(body);
    lidParent.add(lidMesh);
    layers.current.push({ key: paper.key, texture, material, sweep, spring, body, lid: lidMesh, done: first });
    invalidate();
    // Layers are removed in the frame loop once newer paper covers them; see below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paper.key, paper.color, paper.motif]);

  useEffect(
    () => () => {
      for (const layer of layers.current) disposeLayer(layer);
      layers.current = [];
    },
    [],
  );

  /* ---------------------------------- props --------------------------------- */

  const propEntries = useRef<PropEntry[]>([]);
  const propsKey = spec.props.map((p) => `${p.interest}:${p.kind}`).join("|");

  useEffect(() => {
    const parent = propsGroup.current;
    if (!parent) return;
    const wanted = spec.props.map((p) => ({ id: `${look}:${p.interest}:${p.kind}`, kind: p.kind }));
    for (const entry of propEntries.current) {
      if (!wanted.some((w) => w.id === entry.id)) {
        entry.leaving = true;
        entry.presence.set(0);
      }
    }
    wanted.forEach((item, index) => {
      if (propEntries.current.some((entry) => entry.id === item.id && !entry.leaving)) return;
      const mesh = new Mesh(propGeometry(item.kind, look), ceramic);
      mesh.scale.setScalar(0.0001);
      parent.add(mesh);
      propEntries.current.push({
        id: item.id,
        kind: item.kind,
        mesh,
        presence: new Spring(0, SPRINGS.soft).set(1),
        slot: new Spring(index, SPRINGS.soft),
        leaving: false,
        seed: Math.random() * Math.PI * 2,
      });
    });
    // Keep orbit slots in the order the interests were picked.
    const active = propEntries.current.filter((entry) => !entry.leaving);
    active.sort((a, b) => wanted.findIndex((w) => w.id === a.id) - wanted.findIndex((w) => w.id === b.id));
    active.forEach((entry, index) => entry.slot.set(index));
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propsKey, look, ceramic, invalidate]);

  useEffect(
    () => () => {
      for (const entry of propEntries.current) entry.mesh.removeFromParent();
      propEntries.current = [];
    },
    [],
  );

  /* -------------------------------- the frame ------------------------------- */

  const scratch = useMemo(() => ({ quaternion: new Quaternion() }), []);

  useFrame((state, rawDelta) => {
    const m = memory.current;
    const dt = Math.min(rawDelta, 1 / 30);
    m.clock += dt;
    const now = performance.now();
    const st = scene.get();
    const group = rig.current;
    if (!group || !view.current || !float.current || !shell.current || !lid.current) return;
    let moving = false;

    /* camera: 1 world unit = 1 CSS pixel on the page plane */
    const cam = state.camera as PerspectiveCamera;
    const distance = size.height / 2 / Math.tan((CAMERA_FOV * Math.PI) / 360);
    if (m.camHeight !== size.height) {
      cam.fov = CAMERA_FOV;
      cam.near = Math.max(1, distance - 3000);
      cam.far = distance + 3000;
      cam.updateProjectionMatrix();
      m.camHeight = size.height;
    }
    moving = motion.push.step(dt) || moving;
    cam.position.set(0, 0, distance * (1 - motion.push.value));

    /* reveal timeline */
    const plan = st.reveal;
    const elapsed = plan ? now - plan.start : 0;
    const progress = plan ? revealProgress(elapsed, plan.duration, plan.skipped) : null;
    const holdStage = Boolean(plan && !plan.skipped && elapsed < stageStartMs("dock", plan.duration));
    if (plan) {
      moving = true;
      // A skipped reveal jumps to the end this frame; a finished one is cleared a moment later.
      if (plan.skipped || elapsed > plan.duration + 600) queueMicrotask(() => scene.endReveal(plan.id));
    }

    /* where the box should be */
    const anchor: SceneAnchor | null = pickAnchor(scene.anchors(), holdStage, m.anchorEl);
    const role = anchor?.role ?? null;
    const rect = anchor ? anchor.el.getBoundingClientRect() : null;
    const onScreen = Boolean(rect && rect.bottom > -40 && rect.top < size.height + 40 && rect.width > 0);
    const docked = role === "dock";
    const showProps = !docked && spec.props.length > 0;

    // How much room the whole composition needs, in box units.
    const W = motion.dimW.value;
    const H = motion.dimH.value;
    const D = motion.dimD.value;
    const projectedW = W * Math.cos(-BASE_YAW) + D * Math.sin(-BASE_YAW);
    const projectedH = (H + lidBox.height * 0.2) * Math.cos(BASE_PITCH) + D * Math.sin(BASE_PITCH) + 0.22;
    const orbit = Math.max(W, D) / 2 + 0.38;
    const extentW = showProps ? Math.max(projectedW + 0.12, orbit * 2 + 0.34) : projectedW + 0.16;
    const extentH = projectedH + (showProps ? 0.34 : 0.2);

    if (rect && anchor) {
      const fit = Math.min(rect.width / extentW, rect.height / extentH) * 0.94;
      const targetX = rect.left + rect.width / 2 - size.width / 2;
      const targetY = size.height / 2 - (rect.top + rect.height / 2) - fit * 0.08;
      if (!m.started) {
        // First frame: appear in place, no flight.
        motion.fit.jump(fit);
        motion.offX.jump(0);
        motion.offY.jump(0);
        motion.presence.jump(0.6).set(1);
        m.started = true;
      } else if (anchor.el !== m.anchorEl && m.anchorEl !== null) {
        // Moving to a new place: fly there from where the box is now, or from just off the screen
        // when that is far up the page (the end of the home page).
        const far = size.height * 0.8;
        motion.offX.jump(group.position.x - targetX);
        motion.offY.jump(Math.max(-far, Math.min(far, group.position.y - targetY)));
        motion.offX.set(0);
        motion.offY.set(0);
        const ratio = motion.fit.value > 0 ? (motion.fit.value * motion.zoom.value) / fit : 1;
        motion.zoom.jump(Math.min(4, Math.max(0.25, ratio))).set(1);
        motion.fit.jump(fit);
        if (m.anchorRole === "hero" && role === "quiz") {
          // "Find a gift": the camera pushes in and the box turns once on its way into the quiz.
          motion.push.kick(0.9);
          motion.spin.jump(-Math.PI * 2).set(0);
        } else if (role === "stage") {
          motion.push.kick(0.5);
        } else if (m.anchorRole === "hero" && role === "hero") {
          motion.spin.jump(-Math.PI).set(0);
        }
      } else if (m.anchorEl === null) {
        motion.offX.jump(group.position.x - targetX).set(0);
        motion.offY.jump(group.position.y - targetY).set(0);
        motion.fit.jump(fit);
        motion.presence.set(1);
      } else {
        motion.fit.set(fit);
      }
      motion.presence.set(1);
      m.anchorEl = anchor.el;
      m.anchorRole = role;
      moving = stepMany(dt, motion.offX, motion.offY, motion.zoom, motion.fit, motion.presence) || moving;
      const scale = Math.max(0.0001, motion.fit.value * motion.zoom.value * motion.presence.value);
      group.position.set(targetX + motion.offX.value, targetY + motion.offY.value, 0);
      group.scale.setScalar(scale);
      group.visible = true;
    } else {
      // No place for the box on this page: it shrinks away.
      motion.presence.set(0);
      moving = motion.presence.step(dt) || moving;
      group.scale.setScalar(Math.max(0.0001, motion.fit.value * motion.zoom.value * motion.presence.value));
      group.visible = motion.presence.value > 0.01;
      m.anchorEl = null;
      m.anchorRole = null;
    }

    // The tag swings when the box flies sideways (not when the page scrolls).
    const vx = motion.offX.velocity / Math.max(1, group.scale.x);
    motion.tagSwing.kick(Math.max(-2, Math.min(2, -(vx - m.lastVX) * 0.5)));
    motion.bowLean.kick(Math.max(-1.6, Math.min(1.6, (vx - m.lastVX) * 0.35)));
    m.lastVX = vx;

    /* hover, pointer tilt and float (home) */
    const lively = role === "hero" || role === "dev";
    const hover = lively && st.hover;
    let tiltYaw = 0;
    let tiltPitch = 0;
    if (lively && pointer.active && rect) {
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      tiltYaw = Math.max(-1, Math.min(1, (pointer.x - cx) / (size.width / 2))) * TILT;
      tiltPitch = Math.max(-1, Math.min(1, (pointer.y - cy) / (size.height / 2))) * TILT;
    }
    motion.yaw.set(BASE_YAW + tiltYaw);
    motion.pitch.set(BASE_PITCH + tiltPitch);

    /* "something wants out": now and then the lid of the waiting box pops twice by itself */
    if (role === "hero" && !hover && m.clock > m.nextPeek) {
      m.peekAt = m.clock;
      m.peekStage = 0;
      m.nextPeek = m.clock + PEEK_EVERY_S;
    }
    if (m.peekStage < 2 && m.clock - m.peekAt >= m.peekStage * 0.32) {
      motion.shake.kick(m.peekStage === 0 ? 2.6 : -2.2);
      motion.bowBounce.kick(2.4);
      m.lidPop = m.clock + 0.13;
      m.peekStage += 1;
    }

    /* a click on the box: it jumps, the lid flips up and a little paper flies out */
    if (st.pokeAt !== m.pokeAt) {
      m.pokeAt = st.pokeAt;
      if (m.started && lively) {
        motion.hop.kick(4.2);
        motion.shake.kick(7);
        motion.bowBounce.kick(6);
        motion.glow.jump(Math.max(motion.glow.value, 1));
        m.lidPop = m.clock + 0.3;
        m.nextPeek = m.clock + PEEK_EVERY_S;
        const origin = group.position.clone();
        origin.y += group.scale.x * (motion.dimH.value / 2 + 0.05);
        burstConfetti(origin, group.scale.x * 0.7, [...specColors(spec), wrapColors().mid, wrapColors().pale], 0.24);
      }
    }
    const popped = m.clock < m.lidPop;
    motion.lift.set(popped ? 0.13 : hover ? 0.075 : 0);

    /* shake ("finding gifts"): two kicks */
    if (st.shakeAt !== m.shakeAt) {
      m.shakeAt = st.shakeAt;
      m.shakeKicks = 0;
    }
    const sinceShake = now - m.shakeAt;
    if (sinceShake >= 0 && sinceShake < SHAKE_MS) {
      moving = true;
      if (m.shakeKicks === 0) {
        motion.shake.kick(9);
        motion.hop.kick(1.6);
        motion.bowLean.kick(-5);
        m.shakeKicks = 1;
      } else if (m.shakeKicks === 1 && sinceShake > 330) {
        motion.shake.kick(-9);
        motion.hop.kick(1.6);
        motion.bowLean.kick(5);
        m.shakeKicks = 2;
      }
    }

    /* saved gift landed in the corner box */
    if (st.savedPulse !== m.savedPulse) {
      if (m.started) {
        motion.dockPulse.kick(5);
        motion.hop.kick(2.4);
        motion.glow.jump(Math.max(motion.glow.value, 0.9));
      }
      m.savedPulse = st.savedPulse;
    }

    /* opening (results) and closing again (back to the quiz) */
    const openTarget = docked ? 1 : 0;
    if (progress && plan && !plan.skipped && elapsed >= 0) {
      motion.bowOpen.jump(easeOutBack(progress.bow, 0.6));
      motion.ribbonOpen.jump(progress.ribbon * progress.ribbon);
      motion.lidOpen.jump(easeOutBack(progress.lid, 0.8));
      if (progress.confetti > 0 && m.burstFor !== plan.id && rect) {
        m.burstFor = plan.id;
        const origin = group.position.clone();
        origin.y += group.scale.x * (H / 2 + 0.05);
        burstConfetti(origin, group.scale.x, [...specColors(spec), wrapColors().pale], plan.duration < 1000 ? 0.55 : 1);
      }
    } else if (progress && plan && !plan.skipped) {
      motion.bowOpen.jump(0);
      motion.ribbonOpen.jump(0);
      motion.lidOpen.jump(0);
    } else {
      motion.bowOpen.set(openTarget);
      motion.ribbonOpen.set(openTarget);
      motion.lidOpen.set(openTarget);
    }

    const lidGlow = progress && plan && !plan.skipped ? Math.sin(Math.PI * Math.min(1, progress.lid * 1.4)) * 1.1 : 0;
    motion.glow.set(Math.max(hover ? 0.85 : popped ? 0.5 : 0, lidGlow));

    moving =
      stepMany(
        dt,
        motion.yaw,
        motion.pitch,
        motion.spin,
        motion.dimW,
        motion.dimH,
        motion.dimD,
        motion.lift,
        motion.glow,
        motion.hop,
        motion.shake,
        motion.bowOpen,
        motion.ribbonOpen,
        motion.lidOpen,
        motion.ribbonIn,
        motion.bowIn,
        motion.tagIn,
        motion.tagSwing,
        motion.bowLean,
        motion.bowBounce,
        motion.dockPulse,
      ) || moving;

    /* apply */
    view.current.rotation.set(motion.pitch.value, motion.yaw.value + motion.spin.value, 0);
    const bob = lively && onScreen ? Math.sin(m.clock * 1.15) * 0.03 : 0;
    const hopped = motion.hop.value;
    const squash = Math.max(-0.12, Math.min(0, hopped) * 0.7);
    float.current.position.y = bob + Math.max(0, hopped) * 0.55 + Math.max(0, motion.dockPulse.value) * 0.35;
    float.current.rotation.z = motion.shake.value * 0.14 + (lively && onScreen ? Math.sin(m.clock * 0.7) * 0.012 : 0);
    float.current.rotation.x = motion.shake.value * 0.03;

    shell.current.scale.set((W / dims.width) * (1 - squash * 0.45), (H / dims.height) * (1 + squash), (D / dims.depth) * (1 - squash * 0.45));
    shell.current.position.y = (H / 2) * squash;

    // Lid: lifts on hover, flies up and turns when the box opens.
    const k = motion.lidOpen.value;
    lid.current.position.set(-k * 0.45, lidBox.centerY + motion.lift.value + k * 1.5, k * 0.1);
    lid.current.rotation.set(-k * 1.05, k * 0.35, k * 0.6);
    lid.current.scale.setScalar(Math.max(0.0001, 1 - smoothstep(0.62, 1, k)));
    lid.current.visible = k < 0.999;

    const r = motion.ribbonOpen.value;
    const ribbonScale = Math.max(0.0001, motion.ribbonIn.value * (1 - smoothstep(0.55, 1, r)));
    if (bodyRibbon.current) {
      bodyRibbon.current.position.y = -r * 0.45;
      bodyRibbon.current.scale.set(ribbonScale * (1 + r * 0.1), ribbonScale, ribbonScale * (1 + r * 0.1));
      bodyRibbon.current.visible = ribbonScale > 0.001;
    }
    if (lidRibbon.current) {
      lidRibbon.current.position.y = -r * 0.55;
      lidRibbon.current.scale.set(ribbonScale * (1 + r * 0.1), ribbonScale, ribbonScale * (1 + r * 0.1));
      lidRibbon.current.visible = ribbonScale > 0.001;
    }
    if (bow.current && ribbon) {
      const b = motion.bowOpen.value;
      const bowScale = Math.max(0.0001, ribbon.bowScale * motion.bowIn.value * (1 - Math.min(1, b)));
      const lean = Math.max(-0.35, Math.min(0.35, motion.bowLean.value * 0.4));
      const bounce = Math.max(-0.3, Math.min(0.3, motion.bowBounce.value * 0.5));
      bow.current.scale.set(bowScale * (1 - bounce * 0.4), bowScale * (1 + bounce), bowScale * (1 - bounce * 0.4));
      bow.current.rotation.set(0, b * 3, lean);
      bow.current.position.y = lidBox.height / 2 + RIBBON_THICKNESS * 2.2 + b * 0.2;
      bow.current.visible = bowScale > 0.001;
    }

    // Tag hangs under the lid on the front, swinging like a pendulum.
    if (tagPivot.current) {
      const tagScale = Math.max(0.0001, motion.tagIn.value);
      tagPivot.current.scale.setScalar(tagScale);
      tagPivot.current.rotation.set(0, Math.sin(m.clock * 0.9) * 0.08 * tagScale, motion.tagSwing.value);
      tagPivot.current.visible = Boolean(spec.tag) || tagScale > 0.01;
    }

    // Light from inside the box.
    const g = Math.max(0, motion.glow.value);
    if (innerLight.current) innerLight.current.intensity = g * 2.2;
    if (glow.current) {
      glowMaterial.opacity = Math.min(1, g * 0.9);
      glow.current.visible = g > 0.01;
      glow.current.position.y = dims.height / 2 + motion.lift.value * 0.5;
      glow.current.scale.setScalar(1.05 + g * 0.35);
    }

    // Contact shadow: lighter while the box floats or hops up.
    if (shadow.current) {
      const height = Math.max(0, float.current.position.y);
      shadow.current.position.y = -H / 2 - 0.004;
      shadow.current.scale.set(W * 1.75 * (1 + height), D * 1.75 * (1 + height), 1);
      shadowMaterial.opacity = 0.85 * (1 - Math.min(0.6, height * 6));
    }

    /* paper layers: wrap new paper on, then drop the old one */
    const list = layers.current;
    for (let i = 0; i < list.length; i++) {
      const layer = list[i]!;
      if (layer.done) continue;
      moving = layer.spring.step(dt) || moving;
      layer.sweep.value = Math.max(0, layer.spring.value);
      if (layer.spring.value >= 0.999) {
        layer.done = true;
        layer.sweep.value = 1;
        // Everything under a finished layer is hidden: dispose of it.
        const below = list.splice(0, i);
        for (const old of below) disposeLayer(old);
        list.forEach((item, index) => {
          const lift = 1 + index * 0.0025;
          item.body.scale.setScalar(lift);
          item.lid.scale.setScalar(lift);
        });
        i = -1;
      }
    }

    /* props circling the box */
    if (propsGroup.current) {
      const entries = propEntries.current;
      const count = Math.max(1, entries.filter((e) => !e.leaving).length);
      scratch.quaternion.copy(view.current.quaternion).invert();
      for (let i = entries.length - 1; i >= 0; i--) {
        const entry = entries[i]!;
        entry.presence.set(entry.leaving || !showProps ? 0 : 1);
        moving = entry.presence.step(dt) || moving;
        moving = entry.slot.step(dt) || moving;
        const p = Math.max(0, entry.presence.value);
        if (entry.leaving && p < 0.01 && entry.presence.resting) {
          entry.mesh.removeFromParent();
          entries.splice(i, 1);
          continue;
        }
        const angle = m.clock * 0.42 + (entry.slot.value / count) * Math.PI * 2;
        const radius = orbit * (0.35 + 0.65 * p);
        entry.mesh.position.set(
          Math.cos(angle) * radius,
          0.02 + Math.sin(m.clock * 1.3 + entry.seed) * 0.045 + Math.sin(Math.PI * Math.min(1, p)) * 0.42,
          Math.sin(angle) * radius,
        );
        entry.mesh.quaternion.copy(scratch.quaternion);
        entry.mesh.rotateY(Math.sin(m.clock * 0.8 + entry.seed) * 0.55 + (1 - p) * 5);
        entry.mesh.rotateX(-0.25);
        entry.mesh.scale.setScalar(Math.max(0.0001, p * PROP_SCALE));
        entry.mesh.visible = p > 0.005;
      }
    }

    /* keep drawing only while something moves */
    const continuous = onScreen && ((lively && group.visible) || (showProps && propEntries.current.length > 0));
    if ((moving || continuous) && !document.hidden) invalidate();

    /* first frame drawn: the 3D box takes over from the SVG */
    if (st.mode !== "ready" && m.started) scene.setMode("ready");

    /* numbers for /dev/box */
    m.frames += 1;
    m.elapsed += rawDelta;
    if (now - m.statsAt > 500 && scene.anchors().some((a) => a.role === "dev")) {
      const info = state.gl.info;
      scene.setStats({
        triangles: info.render.triangles,
        calls: info.render.calls,
        textures: info.memory.textures,
        geometries: info.memory.geometries,
        fps: m.elapsed > 0 ? Math.round(m.frames / m.elapsed) : 0,
        dpr: state.viewport.dpr,
      });
      m.statsAt = now;
      m.frames = 0;
      m.elapsed = 0;
    }
  });

  const tagHeight = TAG_WIDTH * TAG_ASPECT;
  const tagHole = tagHeight * (0.5 - 52 / 288);

  return (
    <group ref={rig} visible={false}>
      <group ref={view}>
        <mesh ref={shadow} geometry={plane} material={shadowMaterial} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1} />
        <group ref={float}>
          <group ref={shell}>
            <mesh geometry={bodyInsideGeometry} material={insideMaterial} />
            {bodyRibbonGeometry ? <mesh ref={bodyRibbon} geometry={bodyRibbonGeometry} material={satin} /> : null}
            <group ref={lid} position={[0, lidBox.centerY, 0]}>
              <mesh geometry={lidInsideGeometry} material={insideMaterial} />
              {lidRibbonGeometry ? <mesh ref={lidRibbon} geometry={lidRibbonGeometry} material={satin} /> : null}
              {bowGeometry ? (
                <mesh ref={bow} geometry={bowGeometry} material={satin} position={[0, lidBox.height / 2 + RIBBON_THICKNESS * 2.2, 0]} />
              ) : null}
            </group>
            <group ref={tagPivot} position={[dims.width * 0.24, lidBox.bottom - 0.004, dims.depth / 2 + 0.022]}>
              <mesh geometry={stringGeometry} material={stringMaterial} />
              <mesh
                geometry={plane}
                material={tagFrontMaterial}
                scale={[TAG_WIDTH, tagHeight, 1]}
                position={[0, -TAG_STRING - tagHole, 0.002]}
              />
              <mesh
                geometry={plane}
                material={tagBackMaterial}
                scale={[TAG_WIDTH, tagHeight, 1]}
                position={[0, -TAG_STRING - tagHole, -0.002]}
                rotation={[0, Math.PI, 0]}
              />
            </group>
            <pointLight ref={innerLight} position={[0, 0.05, 0]} color={sceneLight(look).inner} intensity={0} distance={0} decay={0} />
            <sprite ref={glow} material={glowMaterial} renderOrder={-1} />
          </group>
          <group ref={propsGroup} />
        </group>
      </group>
    </group>
  );
}

function disposeLayer(layer: PaperLayer) {
  layer.body.removeFromParent();
  layer.lid.removeFromParent();
  layer.material.dispose();
  layer.texture.dispose();
}

function stepMany(dt: number, ...springs: Spring[]): boolean {
  let moving = false;
  for (const spring of springs) moving = spring.step(dt) || moving;
  return moving;
}

