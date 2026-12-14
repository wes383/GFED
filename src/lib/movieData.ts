import { unstable_cache } from "next/cache";
import { cache } from "react";
import type { Locale } from "./prefs";
import {
  findByImdbId,
  getMovie,
  TmdbRequestError,
  type TmdbMovieDetail,
} from "./tmdb";

const IMDB_ID = /^tt\d{7,9}$/;
/**
 * Also stores "not found" answers. `fetch` only persists 200 responses, so
 * without this an invalid or removed TMDB id would be re-requested on every
 * render.
 */
const MOVIE_TTL_SECONDS = 60 * 60;

const fetchMovie = unstable_cache(
  async (id: string, locale: Locale): Promise<TmdbMovieDetail | null> => {
    try {
      if (IMDB_ID.test(id)) {
        const found = await findByImdbId(id, locale);
        return found ? await getMovie(found.id, locale) : null;
      }
      const tmdbId = Number(id);
      if (!Number.isInteger(tmdbId)) return null;
      return await getMovie(tmdbId, locale);
    } catch (error) {
      // A film TMDB does not have is a stable answer worth remembering; an
      // outage or timeout must stay uncached.
      if (error instanceof TmdbRequestError && error.status === 404) {
        return null;
      }
      throw error;
    }
  },
  ["movie-detail"],
  { revalidate: MOVIE_TTL_SECONDS },
);

/**
 * One film lookup per request, shared by `generateMetadata`, the page and the
 * share card. Missing films are remembered for an hour; network failures are
 * not cached at all so an outage cannot pin "not found" for a whole hour.
 */
export const loadMovie = cache(async (id: string, locale: Locale) => {
  try {
    return await fetchMovie(id, locale);
  } catch {
    return null;
  }
});
