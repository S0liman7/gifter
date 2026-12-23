"use client";

import { format, t } from "@/content/strings";
import { useHydrated } from "@/lib/stores";
import { Icon } from "../art/Icon";
import { heartBurst } from "../ui/motion";

type Props = {
  name: string;
  loved: boolean;
  onLove: () => void;
  onReject: () => void;
  comparing: boolean;
  /** Three ideas are already picked for comparing. */
  compareFull: boolean;
  onCompare: () => void;
};

const chip =
  "inline-flex min-h-11 items-center gap-1 rounded-sm px-1 text-[0.95rem] font-medium whitespace-nowrap sm:px-1.5 transition-[background-color,color,transform] duration-200 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50";

/**
 * "Love it", "Not for them" and "Compare" under a result card. They only work once the page
 * is interactive, so they are drawn after hydration (the row keeps its height meanwhile),
 * which keeps the first load of the results lighter on slow phones.
 */
export function CardExtras(props: Props) {
  const hydrated = useHydrated();
  if (!hydrated) return <div className="h-11" aria-hidden="true" />;
  return <ExtrasRow {...props} />;
}

// The toggles keep the same words when pressed (the filled heart or check, the tint and
// aria-pressed show the state), so what is seen is always part of what is announced.
function ExtrasRow({ name, loved, onLove, onReject, comparing, compareFull, onCompare }: Props) {
  return (
    <div className="-mx-1 flex flex-wrap items-center sm:-mx-1.5 sm:gap-x-1">
      <button
        type="button"
        onClick={(event) => {
          if (!loved) heartBurst(event.currentTarget.querySelector("svg"));
          onLove();
        }}
        aria-pressed={loved}
        aria-label={format(t.feedback.loveLabel, { name })}
        className={`${chip} ${loved ? "bg-primary-soft text-primary" : "text-ink hover:bg-primary-soft"}`}
      >
        <Icon name="heart" className={`size-4 ${loved ? "stamped" : ""}`} filled={loved} />
        {t.feedback.love}
      </button>
      <button
        type="button"
        onClick={onReject}
        aria-label={format(t.feedback.rejectLabel, { name })}
        className={`${chip} text-ink hover:bg-primary-soft`}
      >
        <Icon name="thumbDown" className="size-4" />
        {t.feedback.reject}
      </button>
      <button
        type="button"
        onClick={onCompare}
        aria-pressed={comparing}
        disabled={!comparing && compareFull}
        title={!comparing && compareFull ? t.compare.full : undefined}
        aria-label={format(t.compare.addLabel, { name })}
        className={`${chip} ms-auto ${comparing ? "bg-primary-soft text-primary" : "text-ink hover:bg-primary-soft"}`}
      >
        <Icon key={comparing ? "on" : "off"} name={comparing ? "check" : "compare"} className={`size-4 ${comparing ? "stamped" : ""}`} />
        {t.compare.add}
      </button>
    </div>
  );
}
