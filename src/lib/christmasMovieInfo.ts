import type { ChristmasMovieInfo } from "./christmasMovies";
import { loadMovie } from "./movieData";
import type { Locale } from "./prefs";
import { backdropUrl, posterUrl, type TmdbMovieDetail } from "./tmdb";

function certificationOf(movie: TmdbMovieDetail): string | null {
  const origin = movie.origin_country?.[0];
  // Prefer the widely recognised MPAA rating, then the film's home country.
  const countries =
    origin && origin !== "US" ? ["US", origin] : ["US"];

  for (const country of countries) {
    const entry = movie.release_dates?.results.find(
      (item) => item.iso_3166_1 === country,
    );
    const certification = entry?.release_dates
      .find((item) => item.certification?.trim())
      ?.certification.trim();
    if (certification) return certification;
  }

  return null;
}

/** Shape the TMDB detail payload for the Christmas quiz result cards. */
export async function loadChristmasMovieInfo(
  imdbId: string,
  locale: Locale,
): Promise<ChristmasMovieInfo | null> {
  const movie = await loadMovie(imdbId, locale);
  if (!movie) return null;

  let overview = movie.overview?.trim() ?? "";
  if (!overview && locale === "zh") {
    const fallback = await loadMovie(imdbId, "en");
    overview = fallback?.overview?.trim() ?? "";
  }

  return {
    tmdbId: movie.id,
    title: movie.title?.trim() || movie.original_title?.trim() || "",
    originalTitle: movie.original_title?.trim() ?? "",
    overview,
    posterUrl: posterUrl(movie.poster_path, "w500"),
    backdropUrl: backdropUrl(movie.backdrop_path, "w1280"),
    releaseDate: movie.release_date || null,
    runtime: movie.runtime && movie.runtime > 0 ? movie.runtime : null,
    certification: certificationOf(movie),
    genres: (movie.genres ?? []).slice(0, 3).map((genre) => genre.name),
    voteAverage: movie.vote_count > 0 ? movie.vote_average : null,
    voteCount: movie.vote_count > 0 ? movie.vote_count : null,
  };
}