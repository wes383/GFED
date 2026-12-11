export const IMAGE_RETRIES = 2;

const PROXY_BASE = "https://wsrv.nl/";

/** Route a failed image through the wsrv.nl proxy. */
export function proxiedImage(url: string) {
  return `${PROXY_BASE}?url=${encodeURIComponent(url)}`;
}

/** Force a fresh network request for a direct retry. */
export function retriedImage(url: string, attempt: number) {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}retry=${attempt}`;
}
