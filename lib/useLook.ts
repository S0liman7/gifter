"use client";

import { useSyncExternalStore } from "react";
import { siteConfig, type LookName } from "@/config/site";
import { currentLook, subscribeLook } from "./look";

/**
 * The look on screen, for text that names colors ("emerald ribbon") and for the 3D box. The server
 * and the first render use the configured look; a previewed or picked one takes over right after.
 */
export function useLook(): LookName {
  return useSyncExternalStore(subscribeLook, currentLook, () => siteConfig.look);
}
