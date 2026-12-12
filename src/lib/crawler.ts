import { headers } from "next/headers";
import { CRAWLER_UA } from "./crawlerUa";

/** True for crawler, scraper and link-preview requests. */
export async function isCrawlerRequest() {
  try {
    const userAgent = (await headers()).get("user-agent") ?? "";
    return CRAWLER_UA.test(userAgent);
  } catch {
    return false;
  }
}
