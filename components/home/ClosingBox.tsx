"use client";

import { boxLook } from "@/lib/box";
import { useAnswers } from "@/lib/stores";
import { GiftBox } from "../box/GiftBox";
import { BoxAnchor } from "../scene/BoxAnchor";
import { useOnScreen } from "../ui/useOnScreen";

/**
 * The gift again at the end of the home page. The one 3D box leaves the top of the page and drops
 * in here when this comes into view; without 3D the flat box is set down instead.
 */
export function ClosingBox({ className }: { className?: string }) {
  const [answers] = useAnswers();
  const [ref, near] = useOnScreen<HTMLDivElement>("300px 0px");
  return (
    <div ref={ref} className={className}>
      {near ? (
        <BoxAnchor role="hero" hover className="h-full w-full">
          <GiftBox look={boxLook(answers, { dressed: true })} className="h-full w-full" />
        </BoxAnchor>
      ) : null}
    </div>
  );
}
