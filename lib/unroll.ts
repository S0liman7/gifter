import type { LookName } from "@/config/site";
import { currentLook, pickLook } from "./look";
import { prefersReducedMotion } from "./reduced-motion";

/**
 * Changing the paper: the new look unrolls down the page behind a roll of paper (a view
 * transition, styled in motion.css under html[data-unroll]). Browsers without view transitions,
 * and visitors who asked for reduced motion, simply get the new colors.
 */

let latest = 0;

export function unrollLook(look: LookName) {
  if (look === currentLook()) return;
  if (prefersReducedMotion() || typeof document.startViewTransition !== "function") {
    pickLook(look);
    return;
  }

  const root = document.documentElement;
  const run = ++latest;
  document.querySelectorAll(".paper-roll").forEach((element) => element.remove());
  const roll = document.createElement("div");
  roll.className = "paper-roll";
  roll.setAttribute("aria-hidden", "true");
  root.dataset.unroll = "";

  const transition = document.startViewTransition(() => {
    pickLook(look);
    document.body.appendChild(roll);
  });
  const done = () => {
    roll.remove();
    if (run === latest) delete root.dataset.unroll;
  };
  transition.finished.then(done, done);
  // A second pick before this one is ready cancels it; that is not an error.
  transition.ready.catch(() => {});
}
