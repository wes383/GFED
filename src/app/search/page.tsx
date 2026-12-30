import { SearchIcon } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import MovieCard from "@/components/MovieCard";
import Pagination from "@/components/Pagination";
import { fill, yearOf } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { findByImdbId, posterUrl, searchMovies } from "@/lib/tmdb";

interface Props {
  searchParams: Promise<{ q?: string; page?: string }>;
}

const IMDB_ID = /^tt\d{7,9}$/i;

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const [{ q }, { t }] = await Promise.all([searchParams, getI18n()]);
  const query = q?.trim() ?? "";
  if (!query) return { title: t.nav.search };

  return {
    title: fill(t.search.resultsFor, { q: query }),
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const [{ q, page }, { locale, t }] = await Promise.all([
    searchParams,
    getI18n(),
  ]);

  const query = q?.trim() ?? "";
  if (!query) redirect("/");

  // An exact IMDb ID is a lookup, not a text search.
  if (IMDB_ID.test(query)) {
    const imdbId = query.toLowerCase();
    const found = await findByImdbId(imdbId, locale).catch(() => null);
    redirect(found ? `/movie/${found.id}` : `/movie/${imdbId}`);
  }

  const current = Math.max(1, Number(page) || 1);
  const data = await searchMovies(query, current, locale).catch(() => null);
  const totalPages = data?.total_pages ?? 0;
  const hasResults = Boolean(data && data.results.length > 0);

  return (
    <div className="shell py-10 sm:py-12">
      <header className="pb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-text sm:text-[26px]">
            {fill(t.search.resultsFor, { q: query })}
          </h1>
          {data && (
            <span className="text-[11.5px] tabular-nums text-text-tertiary">
              {fill(t.search.total, { n: data.total_results })}
            </span>
          )}
        </div>
      </header>

      {!data && <Empty title={t.search.failed} />}

      {data && !hasResults && <Empty title={t.search.noResults} />}

      {hasResults && data && (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {data.results.map((movie, index) => (
            <MovieCard
              key={movie.id}
              href={`/movie/${movie.id}`}
              title={movie.title}
              meta={yearOf(movie.release_date) ?? ""}
              poster={posterUrl(movie.poster_path, "w342")}
              priority={index < 6}
            />
          ))}
        </div>
      )}

      {data && (
        <Pagination
          basePath="/search"
          params={{ q: query }}
          page={current}
          totalPages={totalPages}
          t={t}
        />
      )}
    </div>
  );
}

function Empty({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-20 text-center">
      <span className="grid size-9 place-items-center rounded-md border border-border-subtle bg-surface-2 text-text-quaternary">
        <SearchIcon className="size-4" />
      </span>
      <p className="text-ui text-text-secondary">{title}</p>
    </div>
  );
}
