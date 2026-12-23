"use client";

import { t } from "@/content/strings";
import { ribbonName, type BoxLook } from "@/lib/box";
import { useLook } from "@/lib/useLook";

/** Visible, live caption under the box: what the last answers changed. */
export function BoxCaption({ look }: { look: BoxLook }) {
  const lookName = useLook();
  const parts: string[] = [];
  parts.push(
    look.interests.length
      ? `${look.interests.map((i) => t.box.papers[i]).join(" + ")} paper`
      : `${t.box.papers.plain} paper`,
  );
  const ribbon = ribbonName(look, lookName);
  if (ribbon) parts.push(ribbon);
  return (
    <p aria-live="polite" className="text-center text-ink-soft first-letter:uppercase">
      {parts.join(" · ")}
    </p>
  );
}
