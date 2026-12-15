import { headers } from "next/headers";

/**
 * Visitor's country code from the edge geo headers, or "" when unknown.
 * Cloudflare's header comes first: behind its proxy Vercel only sees
 * Cloudflare's IP.
 */
export async function getVisitorCountry() {
  try {
    const store = await headers();
    const country = (
      store.get("cf-ipcountry") ??
      store.get("x-vercel-ip-country") ??
      ""
    ).toUpperCase();
    return /^[A-Z]{2}$/.test(country) ? country : "";
  } catch {
    return "";
  }
}
