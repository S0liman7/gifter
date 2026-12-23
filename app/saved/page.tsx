import type { Metadata } from "next";
import { SavedView } from "@/components/saved/SavedView";
import { t } from "@/content/strings";
import { getGiftById } from "@/data/gifts";
import { isLiveProductsEnabled } from "@/lib/providers";
import { parseSavedShare, SAVED_SHARE_PARAM } from "@/lib/share";

export const metadata: Metadata = {
  title: t.meta.savedTitle,
  alternates: { canonical: "/saved" },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function SavedPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const raw = params[SAVED_SHARE_PARAM];
  const value = Array.isArray(raw) ? raw[0] : raw;
  const sharedIds = parseSavedShare(value, (id) => Boolean(getGiftById(id)));
  return <SavedView sharedIds={sharedIds} isSharedLink={value !== undefined} live={isLiveProductsEnabled()} />;
}
