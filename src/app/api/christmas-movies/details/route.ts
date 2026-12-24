import { NextResponse } from "next/server";
import { loadChristmasMovieInfo } from "@/lib/christmasMovieInfo";
import type { ChristmasMovieInfo } from "@/lib/christmasMovies";
import type { Locale } from "@/lib/prefs";

const MAX_IDS = 3;
const IMDB_ID = /^tt\d{7,9}$/;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const locale: Locale = searchParams.get("locale") === "zh" ? "zh" : "en";
  const ids = Array.from(
    new Set(
      (searchParams.get("ids") ?? "")
        .split(",")
        .map((id) => id.trim())
        .filter((id) => IMDB_ID.test(id)),
    ),
  ).slice(0, MAX_IDS);

  if (ids.length === 0) {
    return NextResponse.json({ results: {} });
  }

  const settled = await Promise.allSettled(
    ids.map((id) => loadChristmasMovieInfo(id, locale)),
  );
  const results: Record<string, ChristmasMovieInfo | null> = {};
  settled.forEach((outcome, index) => {
    results[ids[index]] =
      outcome.status === "fulfilled" ? outcome.value : null;
  });

  return NextResponse.json(
    { results },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}