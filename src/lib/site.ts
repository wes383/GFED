const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();

/**
 * Public origin used by robots.txt and sitemap.xml. Set NEXT_PUBLIC_SITE_URL in
 * production; Vercel's production URL is used as a fallback when available.
 */
export const SITE_URL = (
  configured ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");
