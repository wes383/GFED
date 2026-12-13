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
        // Anthropic: block the training crawler, keep search and user-directed
        // fetches, throttled to three pages a minute via the non-standard
        // Crawl-delay extension (seconds between requests).
        userAgent: "ClaudeBot",
        disallow: "/",
      },
      {
        userAgent: "Claude-SearchBot",
        allow: "/",
        crawlDelay: 20,
      },
      {
        userAgent: "Claude-User",
        allow: "/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
