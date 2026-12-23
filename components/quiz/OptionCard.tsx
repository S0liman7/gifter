"use client";

import type { ReactNode } from "react";
import { Icon } from "../art/Icon";
import { flyPick } from "./flyPick";

type Props = {
  label: string;
  description?: string;
  icon?: ReactNode;
  selected: boolean;
  onSelect: () => void;
  /** Looks unavailable but stays focusable (used when 3 interests are already picked). */
  unavailable?: boolean;
  size?: "lg" | "md" | "sm";
};

/**
 * Big tappable answer card, filled in when picked. Uses aria-pressed so screen readers hear
 * "selected". The check sits on the picture when there is one, so long words never run under it;
 * it is stamped on, and in the quiz the picture hops into the gift box.
 */
export function OptionCard({ label, description, icon, selected, onSelect, unavailable = false, size = "lg" }: Props) {
  const padding =
    size === "sm" ? "min-h-12 gap-3 px-3.5 py-2.5" : size === "md" ? "min-h-15 gap-2.5 px-2.5 py-2.5" : "min-h-17 gap-2 px-3 py-3.5 sm:gap-3 sm:px-5";
  const check = "grid shrink-0 place-items-center rounded-full border-2 transition-colors duration-200";
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-disabled={unavailable || undefined}
      onClick={(event) => {
        if (icon && !selected && !unavailable) flyPick(event.currentTarget);
        onSelect();
      }}
      className={`group label-md relative flex w-full items-center border-2 text-start transition-[border-color,background-color,color,transform,opacity] duration-200 active:scale-[0.98] ${padding} ${
        selected ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink hover:border-primary"
      } ${unavailable ? "opacity-45" : ""}`}
    >
      {icon ? (
        <span className="relative shrink-0">
          <span data-pick className="block">
            {icon}
          </span>
          {selected ? (
            <span aria-hidden="true" className={`stamped ${check} absolute -end-2 -top-2 size-6 border-primary bg-on-primary text-primary`}>
              <Icon name="check" className="size-3.5" />
            </span>
          ) : null}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className={`block leading-tight font-semibold ${size === "sm" ? "text-base" : size === "md" ? "text-[1.06rem]" : "text-base sm:text-lg"}`}>{label}</span>
        {description ? (
          <span className={`mt-0.5 block text-sm ${selected ? "text-on-primary" : "text-ink-soft"}`}>{description}</span>
        ) : null}
      </span>
      {icon ? null : (
        <span
          aria-hidden="true"
          className={`${check} size-5 ${selected ? "border-on-primary bg-on-primary text-primary" : "border-line-strong/60 text-transparent"}`}
        >
          <Icon name="check" className={`size-3 ${selected ? "stamped" : ""}`} />
        </span>
      )}
    </button>
  );
}
