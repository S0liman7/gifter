/**
 * The results "big moment", shared by the 3D box and the page so they stay in step.
 *
 * 1. The bow unties and the ribbon falls away
 * 2. The lid flies up and turns
 * 3. Paper confetti bursts out in the wrapping colors
 * 4. The Best Match card rises out of the box
 * 5. The other cards slide into the grid and the box moves to a small corner
 *
 * The full version takes 2.5 seconds; after the first time a 0.6 second version plays.
 * A click or a key press skips it.
 */

export const REVEAL_FULL_MS = 2500;
export const REVEAL_SHORT_MS = 600;
/** How long the box shakes ("finding gifts") before the results open. */
export const SHAKE_MS = 700;

export const REVEAL_STAGES = ["bow", "ribbon", "lid", "confetti", "best", "grid", "dock"] as const;
export type RevealStage = (typeof REVEAL_STAGES)[number];

type Window = readonly [start: number, end: number];

/** Start and end of each stage, as fractions of the whole reveal. */
const FULL: Record<RevealStage, Window> = {
  bow: [0, 0.2],
  ribbon: [0.1, 0.34],
  lid: [0.26, 0.5],
  confetti: [0.34, 0.62],
  best: [0.42, 0.72],
  grid: [0.6, 0.94],
  dock: [0.66, 1],
};

const SHORT: Record<RevealStage, Window> = {
  bow: [0, 0.22],
  ribbon: [0, 0.3],
  lid: [0.08, 0.45],
  confetti: [0.15, 0.6],
  best: [0.2, 0.75],
  grid: [0.3, 0.95],
  dock: [0.35, 1],
};

function windows(durationMs: number): Record<RevealStage, Window> {
  return durationMs <= REVEAL_SHORT_MS ? SHORT : FULL;
}

export function revealDuration(seenBefore: boolean): number {
  return seenBefore ? REVEAL_SHORT_MS : REVEAL_FULL_MS;
}

/** When a stage starts, in milliseconds from the start of the reveal. */
export function stageStartMs(stage: RevealStage, durationMs: number): number {
  return windows(durationMs)[stage][0] * durationMs;
}

/** How long a stage lasts, in milliseconds. */
export function stageLengthMs(stage: RevealStage, durationMs: number): number {
  const [start, end] = windows(durationMs)[stage];
  return (end - start) * durationMs;
}

/** Progress of every stage, from 0 (not started) to 1 (done). A skipped reveal is all done. */
export function revealProgress(elapsedMs: number, durationMs: number, skipped = false): Record<RevealStage, number> {
  const result = {} as Record<RevealStage, number>;
  const all = windows(durationMs);
  for (const stage of REVEAL_STAGES) {
    if (skipped) {
      result[stage] = 1;
      continue;
    }
    const [start, end] = all[stage];
    const t = (elapsedMs / durationMs - start) / (end - start);
    result[stage] = Math.min(1, Math.max(0, t));
  }
  return result;
}
