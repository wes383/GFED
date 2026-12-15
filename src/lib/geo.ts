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

/** Visitor's IP from the proxy headers, or null when unavailable. */
export async function getClientIp() {
  try {
    const store = await headers();
    return (
      store.get("cf-connecting-ip") ??
      store.get("x-real-ip") ??
      store.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      null
    );
  } catch {
    return null;
  }
}

export async function getUserAgent() {
  try {
    return (await headers()).get("user-agent");
  } catch {
    return null;
  }
}
