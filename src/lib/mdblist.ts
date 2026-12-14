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

/**
 * `empty` means MDBList has no ratings for the film; `unavailable` means the
 * lookup itself could not run (daily budget spent, outage), which the UI shows
 * differently so a temporary problem does not look like a data gap.
 */
export type RatingsLookup =
  | { status: "ok"; media: MdblistMedia }
  | { status: "empty" }
  | { status: "unavailable" };

const EMPTY: RatingsLookup = { status: "empty" };
const UNAVAILABLE: RatingsLookup = { status: "unavailable" };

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

export async function getRatings(
  imdbId: string,
  { cacheOnly = false }: { cacheOnly?: boolean } = {},
): Promise<RatingsLookup> {
  const apiKey = process.env.MDBLIST_API_KEY;
  // Ratings are an optional enrichment; a missing key degrades to "no data".
  if (!apiKey) return EMPTY;

  // Crawlers skip ratings entirely. Most of what they fetch is long-tail and
  // not cached anyway, so the lookup would only spend a Redis command.
  if (cacheOnly) return EMPTY;

  // Without Redis, keep the existing fetch cache with a longer lifetime.
  if (!redis) {
    try {
      const res = await fetch(`${BASE}/imdb/movie/${imdbId}/?apikey=${apiKey}`, {
        next: { revalidate: CACHE_TTL_SECONDS },
      });
      if (res.status === 404) return EMPTY;
      if (!res.ok) return UNAVAILABLE;

      const data = (await res.json()) as MdblistMedia;
      return Array.isArray(data.ratings) ? { status: "ok", media: data } : EMPTY;
    } catch {
      return UNAVAILABLE;
    }
  }

  const cacheKey = `${CACHE_PREFIX}${imdbId}`;
  try {
    const cached = await redis.get<CachedRating>(cacheKey);
    if (cached) {
      if ("missing" in cached) return EMPTY;
      if (Array.isArray(cached.ratings)) {
        return { status: "ok", media: cached };
      }
    }

    // Count only real upstream calls, not cached page views.
    const dailyKey = budgetKey();
    const used = await redis.incr(dailyKey);
    if (used === 1) await redis.expire(dailyKey, 2 * 24 * 60 * 60);
    if (used > DAILY_CALL_BUDGET) return UNAVAILABLE;

    const data = await fetchMedia(imdbId, apiKey);
    if (!data) {
      // Remember the miss so repeated views of the same film do not spend the
      // daily budget again.
      await redis.set(cacheKey, MISS_SENTINEL, { ex: MISS_TTL_SECONDS });
      return EMPTY;
    }

    await redis.set(cacheKey, data, { ex: CACHE_TTL_SECONDS });
    return { status: "ok", media: data };
  } catch {
    // Redis or MDBList failure: degrade to "unavailable" rather than bypassing
    // the daily budget.
    return UNAVAILABLE;
  }
}
