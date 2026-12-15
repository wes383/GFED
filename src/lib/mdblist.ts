import { redis } from "./redis";

const BASE = "https://api.mdblist.com";
const CACHE_TTL_RECENT_SECONDS = 2 * 24 * 60 * 60;
const CACHE_TTL_ARCHIVE_SECONDS = 7 * 24 * 60 * 60;
const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;
/** Shorter than a hit: the film may gain ratings later. */
const MISS_TTL_SECONDS = 6 * 60 * 60;
const DAILY_CALL_BUDGET = 900;
/** Caps how many upstream lookups one visitor IP can trigger per day. */
const IP_DAILY_BUDGET = 30;
const CACHE_PREFIX = "gfed:mdb:rating:";
const BUDGET_PREFIX = "gfed:mdb:calls:";
const IP_BUDGET_PREFIX = "gfed:mdb:ip:";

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

function today() {
  return new Date().toISOString().slice(0, 10);
}

function budgetKey(date: string) {
  return `${BUDGET_PREFIX}${date}`;
}

function ipBudgetKey(ip: string, date: string) {
  return `${IP_BUDGET_PREFIX}${date}:${ip}`;
}

/**
 * Recently released films accrue ratings quickly, so they refresh every 2 days;
 * films older than a year have stable ratings and can stay cached for 7 days.
 * Unknown or future release dates take the shorter TTL.
 */
export function cacheTtlSeconds(releaseDate: string | null | undefined) {
  const released = releaseDate ? Date.parse(releaseDate) : Number.NaN;
  return Number.isFinite(released) && Date.now() - released > ONE_YEAR_MS
    ? CACHE_TTL_ARCHIVE_SECONDS
    : CACHE_TTL_RECENT_SECONDS;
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

const QUOTA_TTL_SECONDS = 2 * 24 * 60 * 60;

/**
 * Checks the global and per-IP daily budgets and reserves a slot in one round
 * trip. Doing this with separate GET/INCR/EXPIRE commands costs 6+ commands on
 * every cache miss; a single script keeps the counter atomic and cheap.
 */
const QUOTA_SCRIPT = `
local dailyKey = KEYS[1]
local ipKey = KEYS[2]
local budget = tonumber(ARGV[1])
local ipBudget = tonumber(ARGV[2])
local exempt = ARGV[3] == "1"
local ttl = tonumber(ARGV[4])

local used = tonumber(redis.call("GET", dailyKey) or "0")
if not exempt and used >= budget then
  return {0, used, 0}
end

local ipUsed = 0
if ipKey then
  ipUsed = tonumber(redis.call("GET", ipKey) or "0")
  if not exempt and ipUsed >= ipBudget then
    return {0, used, ipUsed}
  end
end

used = redis.call("INCR", dailyKey)
if used == 1 then
  redis.call("EXPIRE", dailyKey, ttl)
end
if not exempt and used > budget then
  redis.call("DECR", dailyKey)
  return {0, used - 1, ipUsed}
end

if ipKey then
  ipUsed = redis.call("INCR", ipKey)
  if ipUsed == 1 then
    redis.call("EXPIRE", ipKey, ttl)
  end
  if ipUsed > ipBudget then
    redis.call("DECR", ipKey)
    redis.call("DECR", dailyKey)
    return {0, used - 1, ipUsed - 1}
  end
end

return {1, used, ipUsed}
`;

const quotaScript = redis
  ? redis.createScript<[number, number, number]>(QUOTA_SCRIPT)
  : null;

interface QuotaResult {
  allowed: boolean;
  used: number;
  ipUsed: number | null;
}

/** Fallback for Redis setups where scripting is unavailable. */
async function reserveQuotaSequential(
  dailyKey: string,
  ipKey: string | null,
  exempt: boolean,
): Promise<QuotaResult> {
  const store = redis!;
  if (!exempt) {
    const used = (await store.get<number>(dailyKey)) ?? 0;
    if (used >= DAILY_CALL_BUDGET) {
      return { allowed: false, used, ipUsed: null };
    }
    const ipUsed = ipKey ? ((await store.get<number>(ipKey)) ?? 0) : 0;
    if (ipKey && ipUsed >= IP_DAILY_BUDGET) {
      return { allowed: false, used, ipUsed };
    }
  }

  const next = await store.incr(dailyKey);
  if (next === 1) await store.expire(dailyKey, QUOTA_TTL_SECONDS);
  if (!exempt && next > DAILY_CALL_BUDGET) {
    await store.decr(dailyKey);
    return { allowed: false, used: next - 1, ipUsed: null };
  }

  let ipNext: number | null = null;
  if (ipKey) {
    ipNext = await store.incr(ipKey);
    if (ipNext === 1) await store.expire(ipKey, QUOTA_TTL_SECONDS);
    if (ipNext > IP_DAILY_BUDGET) {
      await store.decr(ipKey);
      await store.decr(dailyKey);
      return { allowed: false, used: next - 1, ipUsed: ipNext - 1 };
    }
  }

  return { allowed: true, used: next, ipUsed: ipNext };
}

async function reserveQuota(
  dailyKey: string,
  ipKey: string | null,
  exempt: boolean,
): Promise<QuotaResult> {
  if (!quotaScript) {
    return { allowed: false, used: 0, ipUsed: null };
  }

  try {
    const keys = ipKey ? [dailyKey, ipKey] : [dailyKey];
    const [allowed, used, ipUsed] = await quotaScript.eval(keys, [
      String(DAILY_CALL_BUDGET),
      String(IP_DAILY_BUDGET),
      exempt ? "1" : "0",
      String(QUOTA_TTL_SECONDS),
    ]);
    return { allowed: allowed === 1, used, ipUsed: ipKey ? ipUsed : null };
  } catch {
    return reserveQuotaSequential(dailyKey, ipKey, exempt);
  }
}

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

export interface RatingsOptions {
  cacheOnly?: boolean;
  /** Visitor IP, used to cap how many upstream lookups one source can spend. */
  clientIp?: string | null;
  userAgent?: string | null;
  /** Page or route that triggered the lookup, for upstream call logs. */
  path?: string | null;
  /** TMDB release date, used to pick the cache TTL by film age. */
  releaseDate?: string | null;
  /** Operator bypass from the signed-in cookie; skips both daily budgets. */
  bypass?: boolean;
}

export async function getRatings(
  imdbId: string,
  {
    cacheOnly = false,
    clientIp = null,
    userAgent = null,
    path = null,
    releaseDate = null,
    bypass = false,
  }: RatingsOptions = {},
): Promise<RatingsLookup> {
  const apiKey = process.env.MDBLIST_API_KEY;
  // Ratings are an optional enrichment; a missing key degrades to "no data".
  if (!apiKey) return EMPTY;

  // Crawlers skip ratings entirely. Most of what they fetch is long-tail and
  // not cached anyway, so the lookup would only spend a Redis command.
  if (cacheOnly) return EMPTY;

  const ttlSeconds = cacheTtlSeconds(releaseDate);

  // Without Redis, keep the existing fetch cache with a longer lifetime.
  if (!redis) {
    try {
      console.info("[mdblist] upstream", {
        imdbId,
        ip: clientIp,
        ua: userAgent,
        path,
        used: null,
        ipUsed: null,
      });
      const res = await fetch(`${BASE}/imdb/movie/${imdbId}/?apikey=${apiKey}`, {
        next: { revalidate: ttlSeconds },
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

    // Count only real upstream calls, not cached page views or requests turned
    // away by either budget.
    const exempt = bypass;
    const date = today();
    const dailyKey = budgetKey(date);
    const ipKey = clientIp && !exempt ? ipBudgetKey(clientIp, date) : null;

    const quota = await reserveQuota(dailyKey, ipKey, exempt);
    if (!quota.allowed) return UNAVAILABLE;

    console.info("[mdblist] upstream", {
      imdbId,
      ip: clientIp,
      ua: userAgent,
      path,
      used: quota.used,
      ipUsed: quota.ipUsed,
      exempt,
    });

    const data = await fetchMedia(imdbId, apiKey);
    if (!data) {
      // Remember the miss so repeated views of the same film do not spend the
      // daily budget again.
      await redis.set(cacheKey, MISS_SENTINEL, { ex: MISS_TTL_SECONDS });
      return EMPTY;
    }

    await redis.set(cacheKey, data, { ex: ttlSeconds });
    return { status: "ok", media: data };
  } catch {
    // Redis or MDBList failure: degrade to "unavailable" rather than bypassing
    // the daily budget.
    return UNAVAILABLE;
  }
}
