import { NextResponse } from "next/server";
import { buildCategoryOptions } from "@/lib/awardCategories";
import { getAwardCategories } from "@/lib/awards";
import type { Locale } from "@/lib/prefs";

const SLUG_RE = /^[a-z0-9_]{1,64}$/;
const MAX_SLUGS = 34;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const locale: Locale = searchParams.get("locale") === "zh" ? "zh" : "en";
  const slugs = [
    ...new Set(
      (searchParams.get("slugs") ?? "")
        .split(",")
        .map((slug) => slug.trim())
        .filter((slug) => SLUG_RE.test(slug)),
    ),
  ].slice(0, MAX_SLUGS);

  if (slugs.length === 0) {
    return NextResponse.json({ results: {} });
  }

  const categories = await getAwardCategories(slugs);
  const results: Record<string, ReturnType<typeof buildCategoryOptions>> = {};
  for (const slug of slugs) {
    const names = categories[slug];
    if (names) results[slug] = buildCategoryOptions(names, locale);
  }

  return NextResponse.json(
    { results },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
