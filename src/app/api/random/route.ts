import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { getRandomMovie } from "@/lib/awards";

/**
 * Picks a random film. Fetch callers get its IMDb id as JSON so the home page
 * button can navigate to `/movie/<id>`; opening the URL directly in a browser
 * still redirects to that film page.
 */
export async function GET(request: Request) {
  const imdbId = await getRandomMovie().catch(() => null);
  const wantsHtml =
    request.headers.get("accept")?.includes("text/html") ?? false;

  if (wantsHtml) {
    redirect(imdbId ? `/movie/${imdbId}` : "/?random=failed");
  }

  if (!imdbId) {
    return NextResponse.json(
      { error: "random_unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { id: imdbId },
    { headers: { "Cache-Control": "no-store" } },
  );
}
