import { DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial } from "three";
import type { LookName } from "@/config/site";
import { wrapColors } from "@/lib/look";
import { sceneLight } from "./light";

/**
 * Materials shared by every part of the scene. They live as long as the page, so their
 * shaders can be compiled once at start-up (see Warmup in SceneCanvas) instead of the
 * first time a ribbon or confetti appears.
 */

type Materials = {
  /** Satin ribbon and bows: soft sheen, colors from the geometry. */
  satin: MeshPhysicalMaterial;
  /** The small interest objects: glazed ceramic, colors from the geometry. */
  ceramic: MeshStandardMaterial;
  /** Pale card inside the box and the lid. */
  inside: MeshStandardMaterial;
  /** The tag's string. */
  string: MeshStandardMaterial;
  /** Confetti paper (colors per piece). */
  confetti: MeshStandardMaterial;
};

let shared: Materials | null = null;

export function materials(): Materials {
  if (!shared) {
    shared = {
      satin: new MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.36,
        metalness: 0,
        sheen: 0.45,
        sheenRoughness: 0.42,
        sheenColor: sceneLight().sheen,
        side: DoubleSide,
      }),
      ceramic: new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0 }),
      inside: new MeshStandardMaterial({ color: sceneLight().card, roughness: 0.95, metalness: 0, side: DoubleSide }),
      string: new MeshStandardMaterial({ color: wrapColors().metal, roughness: 0.8, metalness: 0 }),
      confetti: new MeshStandardMaterial({ side: DoubleSide, roughness: 0.75, metalness: 0 }),
    };
  }
  return shared;
}

/** Gives the shared materials the colors of another look (the visitor changed the paper). */
export function tintMaterials(look: LookName) {
  const { satin, inside, string } = materials();
  satin.sheenColor.set(sceneLight(look).sheen);
  inside.color.set(sceneLight(look).card);
  string.color.set(wrapColors(look).metal);
}
