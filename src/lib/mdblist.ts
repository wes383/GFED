const BASE = "https://api.mdblist.com";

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

export async function getMediaByImdbId(
  imdbId: string,
): Promise<MdblistMedia | null> {
  const key = process.env.MDBLIST_API_KEY;
  // Ratings are an optional enrichment; a missing key degrades to "no data".
  if (!key) return null;

  const res = await fetch(`${BASE}/imdb/movie/${imdbId}/?apikey=${key}`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) return null;

  const data = (await res.json()) as MdblistMedia;
  return Array.isArray(data.ratings) ? data : null;
}
