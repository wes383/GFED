import type { Metadata } from "next";
import Link from "next/link";
import FeedbackLink from "@/components/FeedbackLink";
import MovieCard from "@/components/MovieCard";
import MovieFilterPanel from "@/components/MovieFilters";
import Pagination from "@/components/Pagination";
import { PendingDim, PendingNavProvider } from "@/components/PendingNav";
import type { FilterOption } from "@/components/FilterSelects";
import { awardRank, getAwardBodyMeta } from "@/lib/awardBodies";
import { buildCategoryOptions } from "@/lib/awardCategories";
import { getAwards, queryMovies } from "@/lib/awards";
import { mapWithConcurrency } from "@/lib/concurrency";
import { fill, formatNumber } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { LISTS } from "@/lib/lists";
import {
  countActiveFilters,
  DEFAULT_SORT,
  movieFiltersToQuery,
  parseMovieFilters,
} from "@/lib/movieFilters";
import { findByImdbId, posterUrl } from "@/lib/tmdb";

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const PAGE_SIZE = 36;

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const [raw, { t }] = await Promise.all([searchParams, getI18n()]);
  const filters = parseMovieFilters(raw);
  const isPlain =
    countActiveFilters(filters) === 0 &&
    filters.page === 1 &&
    filters.sort === DEFAULT_SORT;

  return {
    title: t.moviesFilter.title,
    description: t.moviesFilter.subtitle,
    alternates: { canonical: "/movies" },
    robots: isPlain ? undefined : { index: false, follow: true },
    openGraph: {
      title: `${t.moviesFilter.title} · GFED`,
      description: t.moviesFilter.subtitle,
      type: "website",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function MoviesFilterPage({ searchParams }: Props) {
  const [raw, { locale, t }] = await Promise.all([
    searchParams,
    getI18n(),
  ]);
  const filters = parseMovieFilters(raw);
  const current = filters.page;

  const [catalog, result] = await Promise.all([
    getAwards().catch(() => null),
    queryMovies(filters, {
      limit: PAGE_SIZE,
      offset: (current - 1) * PAGE_SIZE,
    }).catch(() => null),
  ]);

  const awardOptions: FilterOption[] = (catalog?.awards ?? [])
    .slice()
    .sort(
      (a, b) =>
        awardRank(a.slug) - awardRank(b.slug) ||
        b.wins_count - a.wins_count,
    )
    .map((body) => ({
      value: body.slug,
      label: getAwardBodyMeta(body.slug)?.name[locale] ?? body.name,
    }));
  for (const slug of filters.awards) {
    if (!awardOptions.some((option) => option.value === slug)) {
      awardOptions.push({ value: slug, label: slug });
    }
  }

  const listOptions: FilterOption[] = LISTS.map((list) => ({
    value: list.slug,
    label: list.title[locale],
  }));
  for (const slug of filters.lists) {
    if (!listOptions.some((option) => option.value === slug)) {
      listOptions.push({ value: slug, label: slug });
    }
  }

  const categoryNamesBySlug: Record<string, string[]> = {};
  for (const body of catalog?.awards ?? []) {
    categoryNamesBySlug[body.slug] = (body.categories ?? []).map(
      (item) => item.name,
    );
  }
  for (const slug of filters.awards) {
    const names = [...(categoryNamesBySlug[slug] ?? [])];
    for (const extra of filters.categoryByAward[slug] ?? []) {
      if (!names.includes(extra)) names.push(extra);
    }
    categoryNamesBySlug[slug] = names;
  }
  const categoryOptionsByAward: Record<string, FilterOption[]> = {};
  for (const [slug, names] of Object.entries(categoryNamesBySlug)) {
    categoryOptionsByAward[slug] = buildCategoryOptions(names, locale);
  }

  const cards = await mapWithConcurrency(
    result?.items ?? [],
    8,
    async (item) => ({
      item,
      tmdb: await findByImdbId(item.imdb_id, locale).catch(() => null),
    }),
  );

  const paginationParams = movieFiltersToQuery(filters);
  delete paginationParams.page;

  return (
    <PendingNavProvider>
      <div className="shell py-10 sm:py-12">
        <header className="mb-6">
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
            {t.moviesFilter.title}
          </h1>
        </header>

        <MovieFilterPanel
          locale={locale}
          closeLabel={t.common.close}
          t={t.moviesFilter}
          filters={filters}
          awardOptions={awardOptions}
          listOptions={listOptions}
          categoryOptionsByAward={categoryOptionsByAward}
        />

        <PendingDim>
          {result ? (
            <>
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <p className="text-[12px] tabular-nums text-text-tertiary">
                  {fill(t.moviesFilter.resultsCount, {
                    n: formatNumber(result.total, locale),
                  })}
                </p>
                {result.total > 0 && (
                  <p className="text-[11.5px] tabular-nums text-text-quaternary">
                    {fill(t.moviesFilter.rangeLabel, {
                      start: (current - 1) * PAGE_SIZE + 1,
                      end: Math.min(current * PAGE_SIZE, result.total),
                    })}
                  </p>
                )}
              </div>

              {cards.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border py-16 text-center">
                  <p className="text-[15px] font-medium text-text">
                    {t.moviesFilter.noResults}
                  </p>
                  <p className="mx-auto mt-2 max-w-md px-4 text-[12.5px] leading-relaxed text-text-tertiary">
                    {t.moviesFilter.noResultsHint}
                  </p>
                  <Link
                    href="/movies"
                    className="mt-5 inline-flex h-9 items-center rounded-md border border-border px-3 text-[12.5px] text-text-secondary transition-colors duration-150 hover:text-text"
                  >
                    {t.moviesFilter.reset}
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {cards.map(({ item, tmdb }, index) => {
                    const topPrizes =
                      item.top_prizes_count > 0
                        ? fill(
                            item.top_prizes_count === 1
                              ? t.moviesFilter.statsTopPrizesOne
                              : t.moviesFilter.statsTopPrizes,
                            { n: item.top_prizes_count },
                          )
                        : null;
                    const wins =
                      item.awards_count > 0
                        ? fill(
                            item.awards_count === 1
                              ? t.moviesFilter.statsAwardsOne
                              : t.moviesFilter.statsAwards,
                            { n: item.awards_count },
                          )
                        : null;
                    const listEntries =
                      item.lists_count > 0
                        ? fill(
                            item.lists_count === 1
                              ? t.moviesFilter.statsListsOne
                              : t.moviesFilter.statsLists,
                            { n: item.lists_count },
                          )
                        : null;

                    return (
                      <MovieCard
                        key={item.imdb_id}
                        href={
                          tmdb
                            ? `/movie/${tmdb.id}`
                            : `/movie/${item.imdb_id}`
                        }
                        title={tmdb?.title ?? item.title}
                        meta={[
                          item.year ?? t.moviesFilter.unknownYear,
                          item.director,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                        poster={posterUrl(tmdb?.poster_path ?? null, "w342")}
                        badge={
                          filters.lists.length > 0 && item.best_rank != null
                            ? `#${item.best_rank}`
                            : undefined
                        }
                        priority={index < 6}
                        footer={
                          topPrizes || wins || listEntries ? (
                            <div className="mt-1.5 flex flex-wrap gap-1 text-[10.5px] leading-4 tabular-nums">
                              {topPrizes && (
                                <span className="rounded bg-brand-soft px-1.5 text-brand">
                                  {topPrizes}
                                </span>
                              )}
                              {wins && (
                                <span className="rounded bg-surface-2 px-1.5 text-text-tertiary">
                                  {wins}
                                </span>
                              )}
                              {listEntries && (
                                <span className="rounded bg-surface-2 px-1.5 text-text-tertiary">
                                  {listEntries}
                                </span>
                              )}
                            </div>
                          ) : undefined
                        }
                      />
                    );
                  })}
                </div>
              )}

              <Pagination
                basePath="/movies"
                params={paginationParams}
                page={current}
                totalPages={Math.max(
                  1,
                  Math.ceil(result.total / PAGE_SIZE),
                )}
                t={t}
              />
            </>
          ) : (
            <p className="py-12 text-center text-[13px] text-text-tertiary">
              {t.moviesFilter.failed}
            </p>
          )}
        </PendingDim>

        <FeedbackLink
          label={t.common.feedback}
          locale={locale}
          page="/movies"
          subjectType="page"
          subjectTitle={t.moviesFilter.title}
        />
      </div>
    </PendingNavProvider>
  );
}
