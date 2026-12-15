import { getMovieProfile } from "@/lib/awards";
import { mapWithConcurrency } from "@/lib/concurrency";
import { isCrawlerRequest } from "@/lib/crawler";
import { yearOf } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getRatings } from "@/lib/mdblist";
import { scoreMovie } from "@/lib/score";
import {
  getMovieExternalIds,
  getTrendingMovies,
  posterUrl,
  type TmdbMovie,
} from "@/lib/tmdb";
import MovieCard from "./MovieCard";
import SectionHeading from "./SectionHeading";
import { Skeleton } from "./ui/skeleton";

const CANDIDATES = 12;
const SHOWN = 6;

interface Scored {
  movie: TmdbMovie;
  total: number;
  grade: string;
}

async function scoreTrending(movie: TmdbMovie): Promise<Scored | null> {
  try {
    // Trending results carry no IMDb ID, so resolve it before the lookups.
    const { imdb_id: imdbId } = await getMovieExternalIds(movie.id);
    if (!imdbId) return null;

    const [profile, ratings] = await Promise.all([
      getMovieProfile(imdbId).catch(() => null),
      getRatings(imdbId),
    ]);
    const media = ratings.status === "ok" ? ratings.media : null;
    const score = scoreMovie(profile, media);
    if (score.total === null || score.grade === null) return null;

    return { movie, total: score.total, grade: score.grade };
  } catch {
    return null;
  }
}

/** Highest-scoring films among this week's TMDB trending titles. */
export default async function TopRatedWeek() {
  const [{ locale, t }, crawler] = await Promise.all([
    getI18n(),
    isCrawlerRequest(),
  ]);
  // Crawlers skip ratings entirely, so the section would be empty for them.
  if (crawler) return null;

  const data = await getTrendingMovies(locale).catch(() => null);
  const candidates = data?.results.slice(0, CANDIDATES) ?? [];
  if (candidates.length === 0) return null;

  const scored = await mapWithConcurrency(candidates, 6, scoreTrending);
  const top = scored
    .filter((item): item is Scored => item !== null)
    .sort((a, b) => b.total - a.total)
    .slice(0, SHOWN);
  if (top.length === 0) return null;

  return (
    <section>
      <SectionHeading>{t.home.topRated}</SectionHeading>
      <p className="mt-3 text-[11.5px] text-text-tertiary">
        {t.home.topRatedSubtitle}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {top.map((item, index) => (
          <MovieCard
            key={item.movie.id}
            href={`/movie/${item.movie.id}`}
            title={item.movie.title}
            meta={yearOf(item.movie.release_date) ?? ""}
            poster={posterUrl(item.movie.poster_path, "w342")}
            score={{ total: item.total, grade: item.grade }}
            priority={index < 6}
          />
        ))}
      </div>
    </section>
  );
}

export function TopRatedWeekSkeleton() {
  return (
    <section aria-busy="true">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="mt-3 h-2.5 w-56" />

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: SHOWN }).map((_, index) => (
          <div key={index}>
            <Skeleton className="aspect-[2/3] w-full rounded-md" />
            <Skeleton className="mt-2 h-3 w-4/5" />
            <Skeleton className="mt-1.5 h-2.5 w-2/5" />
          </div>
        ))}
      </div>
    </section>
  );
}
