import { Ratelimit } from "@upstash/ratelimit";
import { NextResponse, type NextRequest } from "next/server";
import { AI_AGENT_UA, CRAWLER_UA } from "@/lib/crawlerUa";
import { redis } from "@/lib/redis";

const limiters = redis
  ? {
      random: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(20, "1 m"),
        prefix: "gfed:rl:random",
      }),
      search: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(20, "1 m"),
        prefix: "gfed:rl:search",
      }),
      movie: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(10, "1 m"),
        prefix: "gfed:rl:movie",
      }),
      catalog: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(60, "1 m"),
        prefix: "gfed:rl:catalog",
      }),
      redirect: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(30, "1 m"),
        prefix: "gfed:rl:redirect",
      }),
    }
  : null;

function limiterFor(pathname: string) {
  if (!limiters) return null;
  if (pathname === "/api/random") return limiters.random;
  if (pathname === "/search") return limiters.search;
  if (pathname.startsWith("/movie/") || pathname.startsWith("/person/")) {
    return limiters.movie;
  }
  if (pathname === "/lists" || pathname.startsWith("/lists/")) {
    return limiters.catalog;
  }
  if (pathname === "/awards" || pathname.startsWith("/awards/")) {
    return limiters.catalog;
  }
  return null;
}

const IMDB_MOVIE = /^\/movie\/(tt\d{7,9})$/i;
const LOOKUP_TTL = 60 * 60 * 1000;
const lookupCache = new Map<string, { id: number | null; expires: number }>();

/** Resolve an IMDb movie ID so the alias URL can redirect before rendering. */
async function resolveImdbMovie(imdbId: string) {
  const now = Date.now();
  const cached = lookupCache.get(imdbId);
  if (cached && cached.expires > now) return cached.id;

  const token = process.env.TMDB_ACCESS_TOKEN;
  const apiKey = process.env.TMDB_API_KEY;
  if (!token && !apiKey) return null;

  const url = new URL(`https://api.themoviedb.org/3/find/${imdbId}`);
  url.searchParams.set("external_source", "imdb_id");
  if (!token) url.searchParams.set("api_key", apiKey!);

  try {
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      movie_results?: { id?: number }[];
    };
    const id = data.movie_results?.[0]?.id ?? null;

    if (lookupCache.size >= 500) lookupCache.clear();
    lookupCache.set(imdbId, { id, expires: now + LOOKUP_TTL });
    return id;
  } catch {
    return null;
  }
}

function tooMany(reset: number, limit: number, remaining: number) {
  return new NextResponse("Too Many Requests", {
    status: 429,
    headers: {
      "Cache-Control": "no-store",
      "Retry-After": String(
        Math.max(1, Math.ceil((reset - Date.now()) / 1000)),
      ),
      "X-RateLimit-Limit": String(limit),
      "X-RateLimit-Remaining": String(remaining),
    },
  });
}

function clientIp(request: NextRequest) {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    null
  );
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const userAgent = request.headers.get("user-agent") ?? "";
  const shareCard = pathname.includes("/opengraph-image");
  // Crawlers never read MDBList and hit cached TMDB/Supabase payloads, so
  // spending a Redis command to rate-limit them only burns quota. Share cards
  // are the exception: generating one can spend a ratings lookup. The page
  // still renders and the IMDb redirect below still runs.
  const crawler = CRAWLER_UA.test(userAgent);

  // AI agents get the static brand card instead of an on-demand render, which
  // would cost a ratings lookup. Social preview fetchers still get the real
  // film card so shared links keep their artwork.
  if (shareCard && AI_AGENT_UA.test(userAgent)) {
    const fallback = request.nextUrl.clone();
    fallback.pathname = "/og-fallback.png";
    fallback.search = "";
    return NextResponse.rewrite(fallback);
  }

  const imdbMatch = IMDB_MOVIE.exec(pathname);

  if (imdbMatch) {
    const redirectLimiter = limiters?.redirect;
    const ip = clientIp(request);
    if (redirectLimiter && ip && !crawler) {
      try {
        const { success, limit, remaining, reset } =
          await redirectLimiter.limit(ip);
        if (!success) return tooMany(reset, limit, remaining);
      } catch {
        // Fail open: a Redis outage should not break the redirect.
      }
    }

    const tmdbId = await resolveImdbMovie(imdbMatch[1].toLowerCase());
    if (tmdbId) {
      const target = request.nextUrl.clone();
      target.pathname = `/movie/${tmdbId}`;
      target.search = "";
      return NextResponse.redirect(target, 308);
    }
  }

  // Crawlers keep their unlimited page access but no longer cost a Redis
  // command; share-card requests stay limited so previews cannot drain the
  // ratings budget.
  if (crawler && !shareCard) return NextResponse.next();

  const limiter = limiterFor(pathname);
  if (!limiter) return NextResponse.next();

  const ip = clientIp(request);
  // Without a trusted client IP, skip limiting rather than sharing one bucket
  // across every visitor.
  if (!ip) return NextResponse.next();

  try {
    const { success, limit, remaining, reset } = await limiter.limit(ip);

    if (!success) return tooMany(reset, limit, remaining);
  } catch {
    // Fail open: a Redis outage should not take the site down.
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/api/random",
    "/search",
    "/movie/:path*",
    "/person/:path*",
    "/lists",
    "/lists/:path*",
    "/awards",
    "/awards/:path*",
  ],
};
