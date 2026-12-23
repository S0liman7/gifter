"use client";

import Link from "next/link";
import { format, t } from "@/content/strings";
import type { BoxLook } from "@/lib/box";
import { useScene } from "@/lib/scene";
import { useHydrated, useSavedGifts } from "@/lib/stores";
import { GiftBox } from "../box/GiftBox";
import { BoxAnchor } from "../scene/BoxAnchor";

/**
 * The small corner box on the results page. After the reveal the 3D box settles here (open);
 * saved cards fly into it and the count goes up. It links to the saved gifts.
 * Without 3D, the flat SVG box stands in, and everything else works the same.
 * `show` is false while the results reveal is still opening the box in the middle.
 */
export function SavedDock({ look, show = true }: { look: BoxLook; show?: boolean }) {
  const { saved } = useSavedGifts();
  const pulse = useScene((state) => state.savedPulse);
  const hydrated = useHydrated();
  const count = saved.length;

  return (
    <Link
      href="/saved"
      aria-label={count ? format(t.reveal.dockLabel, { count }) : t.reveal.dockEmpty}
      inert={!show}
      className={`group fixed right-4 bottom-4 z-20 block outline-offset-4 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] sm:right-6 sm:bottom-6 ${
        show ? "opacity-100" : "translate-y-3 scale-90 opacity-0"
      }`}
    >
      <BoxAnchor
        role="dock"
        className="label-md lit size-20 border-2 border-primary/40 bg-surface shadow-float transition-colors group-hover:border-primary sm:size-24"
      >
        {/* Drawn after hydration: the corner box is never part of the first paint's work. */}
        {hydrated ? (
          <div className="p-2.5">
            <GiftBox look={look} className="h-auto w-full" />
          </div>
        ) : null}
      </BoxAnchor>
      {count > 0 ? (
        <span
          key={pulse}
          aria-hidden="true"
          className={`absolute -top-2 -left-2 grid h-7 min-w-7 place-items-center rounded-full bg-primary px-2 font-semibold text-on-primary ring-2 ring-surface ${pulse > 0 ? "dock-pop" : ""}`}
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
