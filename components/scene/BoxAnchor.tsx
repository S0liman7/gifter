"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { scene, type AnchorRole } from "@/lib/scene";
import { rattle } from "../ui/motion";

type Props = {
  /** What kind of place this is (see lib/scene.ts). The scene picks the most specific one on screen. */
  role: AnchorRole;
  className?: string;
  /** The flat SVG box shown until the 3D box is ready, and kept when it cannot load. */
  children?: ReactNode;
  /** Hover lifts the lid, and a click makes the box jump and drop some confetti (home page). */
  hover?: boolean;
};

/**
 * Marks where the gift box sits on a page. The one 3D canvas draws the box over this spot;
 * the SVG inside stays visible until then, so the page never waits for 3D.
 */
export function BoxAnchor({ role, className, children, hover = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    return scene.addAnchor(role, element);
  }, [role]);

  useEffect(() => {
    if (!hover) return;
    return () => scene.setHover(false);
  }, [hover]);

  const enter = (event: PointerEvent) => {
    if (hover && event.pointerType !== "touch") scene.setHover(true);
  };
  const leave = () => {
    if (hover) scene.setHover(false);
  };

  // Just for fun, like shaking a present: nothing depends on it, so it is not a button.
  const poke = () => {
    if (!hover) return;
    scene.poke();
    if (scene.get().mode !== "ready") rattle(ref.current?.querySelector(".box-fallback"));
  };

  return (
    <div
      ref={ref}
      className={`${hover ? "lift-lid cursor-pointer " : ""}${className ?? ""}`}
      data-box-anchor={role}
      onPointerEnter={enter}
      onPointerLeave={leave}
      onClick={poke}
    >
      {children ? <div className="box-fallback h-full w-full">{children}</div> : null}
    </div>
  );
}
