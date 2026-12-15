import { timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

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

export const MDBLIST_BYPASS_COOKIE = "gfed-mdblist-bypass";

/** True when the browser holds the operator's MDBList quota bypass token. */
export async function hasMdblistBypass() {
  const token = process.env.MDBLIST_BYPASS_TOKEN;
  if (!token) return false;
  try {
    const value = (await cookies()).get(MDBLIST_BYPASS_COOKIE)?.value;
    if (!value) return false;
    const a = Buffer.from(value);
    const b = Buffer.from(token);
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
