"use client";

import type { CSSProperties } from "react";
import { format, t } from "@/content/strings";
import type { BoxLook } from "@/lib/box";
import { GiftBox } from "../box/GiftBox";
import { container } from "../ui/styles";
import { useOnScreen } from "../ui/useOnScreen";

const [first = "Sam", second = "Lina"] = t.home.exampleNames;

/** Three finished boxes showing how answers change the wrapping. */
const EXAMPLES: BoxLook[] = [
  { interests: ["gaming"], occasion: "birthday", budget: "50-100", relationship: "friend", tag: format(t.box.tagName, { name: first }) },
  { interests: ["animals", "music"], occasion: "graduation", budget: "100-200", relationship: "sibling", tag: format(t.box.tagName, { name: second }) },
  { interests: ["fashion", "home"], occasion: "new-home", budget: "50-100", relationship: "parent", tag: t.box.tagsGendered.parent?.female ?? t.box.tags.parent },
];

/**
 * The three boxes on a shelf that runs across the whole page. They sit far below the fold, so they
 * are drawn only when the section comes near the screen (their space is reserved, nothing moves),
 * and are set down on the shelf one after another once it is really in view. The lids lift on hover.
 */
export function BoxExamples() {
  const [list, near] = useOnScreen<HTMLUListElement>("400px 0px");
  const [shelf, seen] = useOnScreen<HTMLSpanElement>("0px 0px -12% 0px");
  return (
    <div className="overflow-x-clip">
      <ul ref={list} className={`${container} grid grid-cols-3 gap-x-1 sm:gap-x-10`}>
        {EXAMPLES.map((look, index) => (
          <li key={look.tag} className="lift-lid text-center">
            <div className="relative">
              {index === 0 ? (
                <span ref={shelf} aria-hidden="true" className="absolute top-full h-2 w-[300vw] -translate-x-[100vw] bg-primary sm:h-3" />
              ) : null}
              <div className="mx-auto flex aspect-[276/222] w-full max-w-[19rem] items-end">
                {near ? (
                  <div className={`relative w-full ${seen ? "set-down" : "opacity-0"}`} style={{ "--i": index } as CSSProperties}>
                    <GiftBox look={look} className="relative h-auto w-full translate-y-[2.5%]" />
                  </div>
                ) : null}
              </div>
            </div>
            <p className="mt-6 leading-tight font-semibold sm:mt-9 sm:text-xl">
              {look.interests.map((interest) => t.options.interests[interest]).join(" + ")}
            </p>
            <p className="mt-0.5 mb-10 text-sm text-ink-soft sm:text-lg">{look.occasion ? t.options.occasions[look.occasion] : ""}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
