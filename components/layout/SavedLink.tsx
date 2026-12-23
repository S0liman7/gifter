"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { format, t } from "@/content/strings";
import { useSavedGifts } from "@/lib/stores";
import { Icon } from "../art/Icon";

export function SavedLink() {
  const { saved } = useSavedGifts();
  const pathname = usePathname();
  const current = pathname === "/saved";
  const count = saved.length;

  return (
    <Link
      href="/saved"
      aria-current={current ? "page" : undefined}
      className="label-sm flex min-h-11 items-center gap-2 border-2 border-foil/45 px-4 font-semibold text-foil transition-colors hover:border-foil aria-[current=page]:border-foil"
    >
      <Icon name="bookmark" className="size-4" filled={count > 0} />
      <span>{t.nav.saved}</span>
      {count > 0 ? (
        <span className="grid min-w-6 place-items-center rounded-full bg-badge px-1.5 text-sm font-semibold text-on-badge">
          <span aria-hidden="true">{count}</span>
          <span className="sr-only">{format(t.nav.savedCount, { count })}</span>
        </span>
      ) : null}
    </Link>
  );
}
