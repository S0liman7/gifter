"use client";

import { boxLook } from "@/lib/box";
import { useAnswers } from "@/lib/stores";
import { BoxAnchor } from "../scene/BoxAnchor";
import { GiftBox } from "../box/GiftBox";

/**
 * The hero box. The 3D box floats here once it has loaded (it turns toward the pointer and
 * lifts its lid on hover); until then, or without WebGL, the flat SVG box is shown.
 * It wears a ribbon and a bow until the quiz starts, then shows the answers given so far.
 */
export function HomeBox({ className }: { className?: string }) {
  const [answers] = useAnswers();
  return (
    <BoxAnchor role="hero" hover className={className}>
      {/* The flat box is set down on the page once, when the page opens. */}
      <div className="set-down h-full w-full">
        <GiftBox look={boxLook(answers, { dressed: true })} className="h-full w-full" />
      </div>
    </BoxAnchor>
  );
}
