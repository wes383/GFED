import type { MetadataRoute } from "next";
import { getAwards, getList } from "@/lib/awards";
import { LISTS } from "@/lib/lists";
import { SITE_URL } from "@/lib/site";
import { getPopularPeople } from "@/lib/tmdb";

const url = (path: string) => `${SITE_URL}${path}`;

/** Top entries per list; enough to cover the site's most important films. */
const LIST_MOVIE_LIMIT = 500;
const POPULAR_PERSON_PAGES = 5;

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    { url: url("/awards"), changeFrequency: "weekly", priority: 0.8 },
    { url: url("/lists"), changeFrequency: "weekly", priority: 0.8 },
    { url: url("/movies"), changeFrequency: "weekly", priority: 0.8 },
    { url: url("/topics"), changeFrequency: "monthly", priority: 0.7 },
    {
      url: url("/topics/christmas-movies"),
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: url("/topics/director-debuts"),
      changeFrequency: "monthly",
      priority: 0.75,
    },
    { url: url("/methodology"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/about"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/changelog"), changeFrequency: "monthly", priority: 0.4 },
    { url: url("/privacy"), changeFrequency: "yearly", priority: 0.3 },
    { url: url("/terms"), changeFrequency: "yearly", priority: 0.3 },
  ];

  const listRoutes: MetadataRoute.Sitemap = LISTS.map((list) => ({
    url: url(`/lists/${list.slug}`),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  let awardRoutes: MetadataRoute.Sitemap = [];
  try {
    const data = await getAwards();
    awardRoutes = (data?.awards ?? []).map((award) => ({
      url: url(`/awards/${award.slug}`),
      changeFrequency: "monthly",
      priority: 0.6,
    }));
  } catch {
    // Awards are an optional discovery surface; keep the stable routes if the
    // API is unavailable at build time.
  }

  const [listPages, personPages] = await Promise.all([
    Promise.all(
      LISTS.map((list) =>
        getList(list.slug, {
          limit: LIST_MOVIE_LIMIT,
          offset: 0,
        }).catch(() => null),
      ),
    ),
    Promise.all(
      Array.from({ length: POPULAR_PERSON_PAGES }, (_, index) =>
        getPopularPeople(index + 1).catch(() => null),
      ),
    ),
  ]);

  const seenMovies = new Set<string>();
  const movieRoutes: MetadataRoute.Sitemap = [];
  for (const list of listPages) {
    for (const entry of list?.entries ?? []) {
      const imdbId = entry.movie.imdb_id;
      if (!imdbId || seenMovies.has(imdbId)) continue;
      seenMovies.add(imdbId);
      // The list API only exposes IMDb IDs; the movie page canonicalises each
      // of these entries to its TMDB URL.
      movieRoutes.push({
        url: url(`/movie/${imdbId}`),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  const seenPeople = new Set<number>();
  const personRoutes: MetadataRoute.Sitemap = [];
  for (const page of personPages) {
    for (const person of page?.results ?? []) {
      if (seenPeople.has(person.id)) continue;
      seenPeople.add(person.id);
      personRoutes.push({
        url: url(`/person/${person.id}`),
        changeFrequency: "weekly",
        priority: 0.5,
      });
    }
  }

  return [
    ...staticRoutes,
    ...listRoutes,
    ...awardRoutes,
    ...movieRoutes,
    ...personRoutes,
  ];
}
