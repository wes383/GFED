import { headers } from "next/headers";
import { CRAWLER_UA, LINK_PREVIEW_UA } from "./crawlerUa";

/** True for crawler, scraper and link-preview requests. */
export async function isCrawlerRequest() {
  try {
    const userAgent = (await headers()).get("user-agent") ?? "";
    return CRAWLER_UA.test(userAgent);
  } catch {
    return false;
  }
}

/** True for fetchers whose share cards are seen by people. */
export async function isLinkPreviewRequest() {
  try {
    const userAgent = (await headers()).get("user-agent") ?? "";
    return LINK_PREVIEW_UA.test(userAgent);
  } catch {
    return false;
  }
}
