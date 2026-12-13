export const PROXY_BASE = "https://wsrv.nl/";

/** Route a failed image through the wsrv.nl proxy. */
export function proxiedImage(url: string) {
  return `${PROXY_BASE}?url=${encodeURIComponent(url)}`;
}
