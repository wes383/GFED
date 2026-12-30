import { yearOf } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getTrendingMovies, posterUrl } from "@/lib/tmdb";
import MovieCard from "./MovieCard";
import SectionHeading from "./SectionHeading";
import { Skeleton } from "./ui/skeleton";

const SHOWN = 12;

export default async function PopularMovies() {
  const { locale, t } = await getI18n();
  const data = await getTrendingMovies(locale).catch(() => null);
  const movies = data?.results.slice(0, SHOWN) ?? [];

  if (movies.length === 0) return null;

  return (
    <section className="pb-4">
      <SectionHeading className="border-b-0 pb-0">
        {t.home.popular}
      </SectionHeading>

      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {movies.map((movie, index) => (
          <MovieCard
            key={movie.id}
            href={`/movie/${movie.id}`}
            title={movie.title}
            meta={yearOf(movie.release_date) ?? ""}
            poster={posterUrl(movie.poster_path, "w342")}
            priority={index < 6}
            titleLines={2}
          />
        ))}
      </div>
    </section>
  );
}

export function PopularMoviesSkeleton() {
  return (
    <section className="pb-4" aria-busy="true">
      <Skeleton className="h-3 w-20" />

      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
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
