import { Ratelimit } from "@upstash/ratelimit";
import { NextResponse, type NextRequest } from "next/server";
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

function clientIp(request: NextRequest) {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    null
  );
}

export async function proxy(request: NextRequest) {
  const limiter = limiterFor(request.nextUrl.pathname);
  if (!limiter) return NextResponse.next();

  const ip = clientIp(request);
  // Without a trusted client IP, skip limiting rather than sharing one bucket
  // across every visitor.
  if (!ip) return NextResponse.next();

  try {
    const { success, limit, remaining, reset } = await limiter.limit(ip);

    if (!success) {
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
