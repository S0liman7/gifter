import "server-only";

import { siteConfig } from "@/config/site";
import { AmazonProvider, type AmazonProviderConfig, type CredentialVersion } from "./amazon";
import { FallbackProvider, LocalProvider } from "./local";
import type { GiftProvider } from "./types";

export type { GiftProvider, ProductOffer } from "./types";

const VERSIONS: CredentialVersion[] = ["3.1", "3.2", "3.3"];

/**
 * Reads the Amazon Creators API settings from the environment (.env.local).
 * Returns null — and Gifter stays on LocalProvider — unless the API is switched on
 * and every required value is present.
 */
export function readAmazonConfig(env: NodeJS.ProcessEnv = process.env): AmazonProviderConfig | null {
  if (env.AMAZON_CREATORS_API_ENABLED !== "true") return null;

  const credentialId = env.AMAZON_CREATORS_CREDENTIAL_ID?.trim();
  const credentialSecret = env.AMAZON_CREATORS_CREDENTIAL_SECRET?.trim();
  const versionRaw = env.AMAZON_CREATORS_CREDENTIAL_VERSION?.trim() || "3.1";
  const marketplace = env.AMAZON_CREATORS_MARKETPLACE?.trim() || siteConfig.amazon.store;
  const partnerTag = env.AMAZON_CREATORS_PARTNER_TAG?.trim() || siteConfig.amazon.tag;
  const tps = Number(env.AMAZON_CREATORS_TPS) > 0 ? Number(env.AMAZON_CREATORS_TPS) : 1;

  const problems: string[] = [];
  if (!credentialId) problems.push("AMAZON_CREATORS_CREDENTIAL_ID is empty");
  if (!credentialSecret) problems.push("AMAZON_CREATORS_CREDENTIAL_SECRET is empty");
  if (!VERSIONS.includes(versionRaw as CredentialVersion)) problems.push("AMAZON_CREATORS_CREDENTIAL_VERSION must be 3.1, 3.2 or 3.3");
  if (!partnerTag) problems.push("no partner tag (set AMAZON_CREATORS_PARTNER_TAG or amazon.tag in config/site.ts)");

  if (problems.length > 0) {
    console.warn(`[gifter] Amazon Creators API is enabled but not configured: ${problems.join("; ")}. Using local links.`);
    return null;
  }

  return {
    credentialId: credentialId!,
    credentialSecret: credentialSecret!,
    version: versionRaw as CredentialVersion,
    marketplace,
    partnerTag,
    tps,
  };
}

let provider: GiftProvider | null = null;
let amazonConfig: AmazonProviderConfig | null | undefined;

function currentAmazonConfig(): AmazonProviderConfig | null {
  if (amazonConfig === undefined) amazonConfig = readAmazonConfig();
  return amazonConfig;
}

/** The provider for this server process (created once, so its caches are shared). */
export function getGiftProvider(): GiftProvider {
  if (!provider) {
    const config = currentAmazonConfig();
    provider = config
      ? new FallbackProvider(new AmazonProvider(config), new LocalProvider(), (error, gift) => {
          console.warn(`[gifter] Amazon lookup failed for ${gift.id}; using a search link.`, error);
        })
      : new LocalProvider();
  }
  return provider;
}

/** True when product details come from the Amazon Creators API. */
export function isLiveProductsEnabled(): boolean {
  return currentAmazonConfig() !== null;
}
