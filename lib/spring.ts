/**
 * A tiny damped spring, used for every movement of the 3D box.
 * Springs never move in a straight line, overshoot a little, and can be given a new
 * target at any moment: the current speed carries over, so a new answer interrupts an
 * old animation smoothly instead of waiting for it.
 */

export type SpringConfig = { stiffness: number; damping: number };

/** Damping ratios of about 0.7 to 0.8: a small overshoot, then rest. */
export const SPRINGS = {
  /** Most movements: answers, lid, ribbon. */
  soft: { stiffness: 150, damping: 18 },
  /** Quick reactions: hover, pointer tilt. */
  snappy: { stiffness: 320, damping: 27 },
  /** Big, calm moves: the box flying to another place on the page. */
  glide: { stiffness: 90, damping: 15 },
  /** Wobbles: shakes and bounces (low damping on purpose). */
  wobble: { stiffness: 520, damping: 11 },
  /** Soft things that keep moving after the box has stopped: the loops of the bow. */
  loose: { stiffness: 260, damping: 7 },
} satisfies Record<string, SpringConfig>;

const MAX_STEP = 1 / 120;
const REST = 0.0005;

export class Spring {
  value: number;
  velocity = 0;
  target: number;
  config: SpringConfig;

  constructor(value: number, config: SpringConfig = SPRINGS.soft) {
    this.value = value;
    this.target = value;
    this.config = config;
  }

  /** Moves toward a new target, keeping the current speed. */
  set(target: number): this {
    this.target = target;
    return this;
  }

  /** Jumps straight to a value, with no movement. */
  jump(value: number): this {
    this.value = value;
    this.target = value;
    this.velocity = 0;
    return this;
  }

  /** Adds speed, for a kick or a bounce. */
  kick(velocity: number): this {
    this.velocity += velocity;
    return this;
  }

  get resting(): boolean {
    return Math.abs(this.velocity) < REST && Math.abs(this.value - this.target) < REST;
  }

  /** Advances by `dt` seconds. Returns true while still moving. */
  step(dt: number): boolean {
    if (this.resting) {
      this.value = this.target;
      this.velocity = 0;
      return false;
    }
    let remaining = Math.min(dt, 0.1);
    const { stiffness, damping } = this.config;
    while (remaining > 0) {
      const h = Math.min(remaining, MAX_STEP);
      const force = -stiffness * (this.value - this.target) - damping * this.velocity;
      this.velocity += force * h;
      this.value += this.velocity * h;
      remaining -= h;
    }
    return true;
  }
}

/** Steps a list of springs; true while any of them still moves. */
export function stepAll(springs: Spring[], dt: number): boolean {
  let moving = false;
  for (const spring of springs) moving = spring.step(dt) || moving;
  return moving;
}
