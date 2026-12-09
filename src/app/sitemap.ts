import type { MetadataRoute } from "next";
import { getAwards } from "@/lib/awards";
import { LISTS } from "@/lib/lists";
import { SITE_URL } from "@/lib/site";

const url = (path: string) => `${SITE_URL}${path}`;

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    { url: url("/awards"), changeFrequency: "weekly", priority: 0.8 },
    { url: url("/lists"), changeFrequency: "weekly", priority: 0.8 },
    { url: url("/about"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/privacy"), changeFrequency: "yearly", priority: 0.3 },
    { url: url("/terms"), changeFrequency: "yearly", priority: 0.3 },
  ];

  const listRoutes: MetadataRoute.Sitemap = LISTS.map((list) => ({
    url: url(`/lists/${list.slug}`),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  let awardRoutes: MetadataRoute.Sitemap = [];
  try {
    const data = await getAwards();
    awardRoutes = (data?.awards ?? []).map((award) => ({
      url: url(`/awards/${award.slug}`),
      changeFrequency: "monthly",
      priority: 0.6,
    }));
  } catch {
    // Awards are an optional discovery surface; keep the stable routes if the
    // API is unavailable at build time.
  }

  return [...staticRoutes, ...listRoutes, ...awardRoutes];
}
