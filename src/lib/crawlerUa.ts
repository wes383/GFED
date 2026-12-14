/**
 * Crawler user-agent tokens. An explicit list is used instead of a generic
 * "bot" match so real browsers are not caught by accident — e.g. the CUBOT
 * phone brand or WhatsApp's in-app browser.
 *
 * Kept free of server-only imports so the edge proxy can reuse it.
 */
export const CRAWLER_UA = new RegExp(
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

/**
 * AI agents whose requests should not trigger on-demand share images, since
 * generating one costs a ratings lookup. Social preview fetchers are left out
 * on purpose so shared links keep their film-specific cards.
 */
export const AI_AGENT_UA =
  /gptbot\/|claudebot\/|oai-searchbot|claude-searchbot|ccbot|perplexitybot|meta-externalagent|cohere-ai|ai2bot/i;

/**
 * Link-preview fetchers. Their share cards are shown to people, so unlike other
 * crawlers they may spend a ratings lookup when a card is generated.
 */
export const LINK_PREVIEW_UA =
  /facebookexternalhit|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|embedly|skypeuripreview|iframely|quora link preview/i;
