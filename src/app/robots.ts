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
        // Pure training and corpus crawlers stay out. Search and user-initiated
        // agents (OAI-SearchBot, Claude-SearchBot, PerplexityBot, ChatGPT-User,
        // Claude-User) plus mixed crawlers such as Bytespider and Amazonbot are
        // still allowed.
        userAgent: [
          "GPTBot",
          "ClaudeBot",
          "Google-Extended",
          "Applebot-Extended",
          "meta-externalagent",
          "CCBot",
          "cohere-ai",
          "Ai2Bot",
        ],
        disallow: "/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
