import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { COLLECTION_SLUGS } from "@/lib/types";

export default function sitemap(): MetadataRoute.Sitemap {
  const editPaths = COLLECTION_SLUGS.map((slug) => `/collections/${slug}`);
  return ["/", "/quiz", "/collections", ...editPaths, "/about", "/privacy"].map((path) => ({
    url: new URL(path, siteConfig.url).toString(),
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : path === "/quiz" || path.startsWith("/collections") ? 0.8 : 0.5,
  }));
}
