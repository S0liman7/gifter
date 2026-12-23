"use client";

import { format, t } from "@/content/strings";
import { Icon } from "../art/Icon";
import { buttonClass } from "../ui/styles";

/** Bar at the bottom left while ideas are picked for comparing (up to 3). */
export function CompareTray({ count, onOpen, onClear }: { count: number; onOpen: () => void; onClear: () => void }) {
  if (count === 0) return null;
  return (
    <div
      role="region"
      aria-label={t.compare.title}
      className="label-md fixed bottom-4 left-4 right-28 z-30 flex flex-wrap items-center gap-x-2 border-2 border-primary/40 bg-surface px-4 py-2 shadow-float sm:right-auto sm:bottom-6 sm:left-6 sm:flex-nowrap sm:py-2.5 sm:pr-3 sm:pl-5"
    >
      <p className="w-full ps-1 font-semibold whitespace-nowrap sm:w-auto sm:ps-0">{format(t.compare.tray, { count })}</p>
      <button type="button" onClick={onClear} className={buttonClass("ghost", "sm", "max-sm:px-2")}>
        {t.compare.clear}
      </button>
      <button type="button" onClick={onOpen} className={buttonClass("primary", "sm", "flex-1 max-sm:px-3 sm:flex-none")} aria-haspopup="dialog">
        <Icon name="compare" className="size-4" />
        {t.compare.open}
      </button>
    </div>
  );
}
