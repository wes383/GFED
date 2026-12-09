import { redirect } from "next/navigation";
import { getRandomMovie } from "@/lib/awards";

export async function GET() {
  const imdbId = await getRandomMovie().catch(() => null);
  redirect(imdbId ? `/movie/${imdbId}` : "/?random=failed");
}
