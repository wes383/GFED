import { redis } from "./redis";

const BASE = "https://api.mdblist.com";
const CACHE_TTL_SECONDS = 24 * 60 * 60;
/** Shorter than a hit: the film may gain ratings later. */
const MISS_TTL_SECONDS = 6 * 60 * 60;
const DAILY_CALL_BUDGET = 900;
const CACHE_PREFIX = "gfed:mdb:rating:";
const BUDGET_PREFIX = "gfed:mdb:calls:";

export interface MdblistRating {
  source: string;
  value: number | null;
  score: number | null;
  votes: number | null;
  url: string | number | null;
}

export interface MdblistMedia {
  title: string;
  year: number | null;
  score: number | null;
  score_average: number | null;
  ratings: MdblistRating[];
}

function budgetKey() {
  return `${BUDGET_PREFIX}${new Date().toISOString().slice(0, 10)}`;
}

/** Marks a film MDBList has no ratings for, so the miss is not re-requested. */
const MISS_SENTINEL = { missing: true } as const;
type CachedRating = MdblistMedia | typeof MISS_SENTINEL;

async function fetchMedia(imdbId: string, key: string) {
  const res = await fetch(`${BASE}/imdb/movie/${imdbId}/?apikey=${key}`, {
    cache: "no-store",
  });
  // A 404 is a definitive answer. Rate limits and outages throw instead so the
  // failure is never cached.
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`MDBList request failed with ${res.status}`);

  const data = (await res.json()) as MdblistMedia;
  return Array.isArray(data.ratings) ? data : null;
}

export async function getMediaByImdbId(
  imdbId: string,
  { cacheOnly = false }: { cacheOnly?: boolean } = {},
): Promise<MdblistMedia | null> {
  const apiKey = process.env.MDBLIST_API_KEY;
  // Ratings are an optional enrichment; a missing key degrades to "no data".
  if (!apiKey) return null;

  // Crawlers skip ratings entirely. Most of what they fetch is long-tail and
  // not cached anyway, so the lookup would only spend a Redis command.
  if (cacheOnly) return null;

  // Without Redis, keep the existing fetch cache with a longer lifetime.
  if (!redis) {
    const res = await fetch(`${BASE}/imdb/movie/${imdbId}/?apikey=${apiKey}`, {
      next: { revalidate: CACHE_TTL_SECONDS },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as MdblistMedia;
    return Array.isArray(data.ratings) ? data : null;
  }

  const cacheKey = `${CACHE_PREFIX}${imdbId}`;
  try {
    const cached = await redis.get<CachedRating>(cacheKey);
    if (cached) {
      if ("missing" in cached) return null;
      if (Array.isArray(cached.ratings)) return cached;
    }

    // Count only real upstream calls, not cached page views.
    const dailyKey = budgetKey();
    const used = await redis.incr(dailyKey);
    if (used === 1) await redis.expire(dailyKey, 2 * 24 * 60 * 60);
    if (used > DAILY_CALL_BUDGET) return null;

    const data = await fetchMedia(imdbId, apiKey);
    if (!data) {
      // Remember the miss so repeated views of the same film do not spend the
      // daily budget again.
      await redis.set(cacheKey, MISS_SENTINEL, { ex: MISS_TTL_SECONDS });
      return null;
    }

    await redis.set(cacheKey, data, { ex: CACHE_TTL_SECONDS });
    return data;
  } catch {
    // Redis or MDBList failure: degrade to no ratings rather than bypassing
    // the daily budget.
    return null;
  }
}
