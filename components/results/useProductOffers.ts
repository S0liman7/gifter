"use client";

import { useEffect, useMemo, useState } from "react";
import { buildAmazonLink } from "@/lib/amazon";
import type { ProductOffer } from "@/lib/providers/types";
import type { Gift } from "@/lib/types";

/** Offers fetched from /api/products during this visit, shared by every card. */
const fetched = new Map<string, ProductOffer>();
const inFlight = new Map<string, Promise<ProductOffer | null>>();

function localOffer(gift: Gift): ProductOffer {
  return { giftId: gift.id, url: buildAmazonLink(gift), source: "local" };
}

async function fetchOffer(id: string): Promise<ProductOffer | null> {
  const existing = inFlight.get(id);
  if (existing) return existing;
  const request = fetch(`/api/products?id=${encodeURIComponent(id)}`)
    .then(async (response) => {
      if (!response.ok) return null;
      const data = (await response.json()) as { offer?: ProductOffer };
      if (data.offer) fetched.set(id, data.offer);
      return data.offer ?? null;
    })
    .catch(() => null)
    .finally(() => inFlight.delete(id));
  inFlight.set(id, request);
  return request;
}

/**
 * One offer per gift. Without the Amazon API (`live` false) this is just the local
 * Amazon link, computed instantly. With it, cards start with the local link and upgrade
 * when the server returns real product details.
 */
export function useProductOffers(gifts: Gift[], live: boolean): { offers: Record<string, ProductOffer>; loading: Set<string> } {
  const [version, setVersion] = useState(0);
  const ids = gifts.map((gift) => gift.id).join(",");

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    const missing = ids.split(",").filter((id) => id && !fetched.has(id));
    for (const id of missing) {
      void fetchOffer(id).then(() => {
        if (!cancelled) setVersion((v) => v + 1);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [ids, live]);

  return useMemo(() => {
    const offers: Record<string, ProductOffer> = {};
    const loading = new Set<string>();
    for (const gift of gifts) {
      const live_ = live ? fetched.get(gift.id) : undefined;
      offers[gift.id] = live_ ?? localOffer(gift);
      if (live && !live_) loading.add(gift.id);
    }
    return { offers, loading };
    // `version` re-runs this after each fetch completes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gifts, live, version]);
}
