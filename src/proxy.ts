import { NextResponse, type NextRequest } from "next/server";
import { AI_AGENT_UA } from "@/lib/crawlerUa";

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

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const userAgent = request.headers.get("user-agent") ?? "";
  const shareCard = pathname.includes("/opengraph-image");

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
    const tmdbId = await resolveImdbMovie(imdbMatch[1].toLowerCase());
    if (tmdbId) {
      const target = request.nextUrl.clone();
      target.pathname = `/movie/${tmdbId}`;
      target.search = "";
      return NextResponse.redirect(target, 308);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/movie/:path*"],
};
