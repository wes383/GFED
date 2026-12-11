import { headers } from "next/headers";

/**
 * Known crawlers, link-preview fetchers and scripted clients. An explicit list
 * is used instead of a generic "bot" match so real browsers are not caught by
 * accident — e.g. the CUBOT phone brand or WhatsApp's in-app browser, where a
 * false positive would cost a real visitor their ratings.
 */
const CRAWLER_UA = new RegExp(
  [
    // Search engines
    "googlebot",
    "bingbot",
    "bingpreview",
    "baiduspider",
    "yandexbot",
    "duckduckbot",
    "bytespider",
    "sogou web spider",
    "360spider",
    "petalbot",
    "applebot",
    "yisouspider",
    "google-inspectiontool",
    "googleother",
    "mediapartners-google",
    "feedfetcher-google",
    "apis-google",
    "google-read-aloud",
    // AI crawlers
    "gptbot/",
    "oai-searchbot",
    "claudebot/",
    "claude-searchbot",
    "ccbot",
    "perplexitybot",
    "amazonbot",
    // SEO tools
    "ahrefsbot",
    "semrushbot",
    "mj12bot",
    "dotbot",
    "blexbot",
    "seznambot",
    // Link previews
    "facebookexternalhit",
    "twitterbot",
    "linkedinbot",
    "slackbot",
    "discordbot",
    "telegrambot",
    "embedly",
    "ia_archiver",
    "skypeuripreview",
    "iframely",
    "quora link preview",
    // Automation and scripts
    "chrome-lighthouse",
    "headlesschrome",
    "phantomjs",
    "scrapy",
    "python-requests",
    "go-http-client",
    "node-fetch",
    "axios",
    "curl",
    "wget",
  ].join("|"),
  "i",
);

export async function isCrawlerRequest() {
  try {
    const userAgent = (await headers()).get("user-agent") ?? "";
    return CRAWLER_UA.test(userAgent);
  } catch {
    return false;
  }
}
