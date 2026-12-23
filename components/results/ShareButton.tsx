"use client";

import { useState } from "react";
import { t } from "@/content/strings";
import { Icon } from "../art/Icon";
import { useToast } from "../providers/ToastProvider";
import { buttonClass } from "../ui/styles";

type Props = {
  /** Path to share, e.g. /results?for=friend… (never contains the friend's name). */
  path: string;
  title: string;
  text: string;
  label?: string;
  className?: string;
  size?: "sm" | "md";
  /** "foilLine" on wrapping-paper bands. */
  variant?: "secondary" | "foilLine";
  /** Toast after copying. */
  copiedMessage?: string;
};

/**
 * Shares a link: the native share sheet on phones, the clipboard elsewhere,
 * and a selectable text box if the clipboard is blocked.
 */
export function ShareButton({ path, title, text, label = t.common.share, className = "", size = "md", variant = "secondary", copiedMessage = t.common.linkCopied }: Props) {
  const toast = useToast();
  const [manualUrl, setManualUrl] = useState<string | null>(null);

  async function share() {
    const url = new URL(path, window.location.origin).toString();
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (coarse && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setManualUrl(null);
      toast.show(copiedMessage);
    } catch {
      setManualUrl(url);
      toast.show(t.common.copyFailed);
    }
  }

  return (
    <div className={className}>
      <button type="button" onClick={share} className={buttonClass(variant, size)}>
        <Icon name="share" className={size === "sm" ? "size-4" : "size-5"} />
        {label}
      </button>
      {manualUrl ? (
        <input
          readOnly
          value={manualUrl}
          aria-label={t.common.copyLink}
          onFocus={(event) => event.currentTarget.select()}
          autoFocus
          className="mt-2 block min-h-11 w-full border-b-2 border-line-strong bg-surface px-3 text-sm text-ink"
        />
      ) : null}
    </div>
  );
}
