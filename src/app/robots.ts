import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/search"],
      },
      {
        // Block all Claude / Anthropic crawlers and agents.
        userAgent: [
          "ClaudeBot",
          "Claude-SearchBot",
          "Claude-Web",
          "Claude",
          "anthropic-ai",
        ],
        disallow: "/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
