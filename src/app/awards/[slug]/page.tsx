import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import CategoryFilter from "@/components/CategoryFilter";
import FeedbackLink from "@/components/FeedbackLink";
import Pagination from "@/components/Pagination";
import ParamSelect from "@/components/ParamSelect";
import { PendingDim, PendingNavProvider } from "@/components/PendingNav";
import { getAward, type AwardDetail, type AwardWin } from "@/lib/awards";
import { mapWithConcurrency } from "@/lib/concurrency";
import { categoryName } from "@/lib/awardCategories";
import { getAwardBodyMeta } from "@/lib/awardBodies";
import { fill, formatNumber } from "@/lib/format";
import { findByImdbId } from "@/lib/tmdb";
import { getI18n } from "@/lib/i18n";

const PAGE_SIZE = 60;
const FETCH_LIMIT = 500;
const YEAR = /^\d{4}$/;

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    year?: string;
    page?: string;
    category?: string | string[];
  }>;
}

interface Wins {
  detail: AwardDetail;
  total: number;
  rows: AwardWin[];
}

/** Joins selections into a stable cache key; the array itself changes identity. */
function categoryKey(categories: string[]) {
  return [...new Set(categories)].sort().join("\u0000");
}

const loadWins = cache(
  async (
    slug: string,
    year: string | undefined,
    key: string,
    page: number,
  ): Promise<Wins | null> => {
    const categories = key ? key.split("\u0000") : [];

    if (categories.length === 0) {
      const detail = await getAward(slug, {
        year,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      });

      return detail
        ? { detail, total: detail.total, rows: detail.wins }
        : null;
    }

    // The API matches category names as substrings, so picking `Best Film`
    // also returns `Best Film Editing`. Pull the narrowed set in 500-row chunks,
    // keep exact matches, then paginate in memory so totals stay honest.
    const first = await getAward(slug, {
      year,
      category: categories,
      limit: FETCH_LIMIT,
      offset: 0,
    });
    if (!first) return null;

    const pages = Math.max(1, Math.ceil(first.total / FETCH_LIMIT));
    const rest = await Promise.all(
      Array.from({ length: pages - 1 }, (_, index) =>
        getAward(slug, {
          year,
          category: categories,
          limit: FETCH_LIMIT,
          offset: (index + 1) * FETCH_LIMIT,
        }),
      ),
    );

    const exact = [first.wins, ...rest.map((chunk) => chunk?.wins ?? [])]
      .flat()
      .filter((win) => win.category && categories.includes(win.category));

    return {
      detail: first,
      total: exact.length,
      rows: exact.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    };
  },
);

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const [{ slug }, { year, page, category }, { locale, t }] = await Promise.all([
    params,
    searchParams,
    getI18n(),
  ]);
  const current = Math.max(1, Number(page) || 1);
  const yearFilter = year && YEAR.test(year) ? year : undefined;
  const requested = category
    ? Array.isArray(category)
      ? category
      : [category]
    : [];

  const result = await loadWins(
    slug,
    yearFilter,
    categoryKey(requested),
    current,
  );
  if (!result) return { title: t.awards.title };

  const selected = requested.filter((value) =>
    (result.detail.categories ?? []).includes(value),
  );
  const categoryLabel =
    selected.length > 0
      ? `${categoryName(selected[0], locale)}${
          selected.length > 1 ? ` +${selected.length - 1}` : ""
        }`
      : null;
  const title = [
    result.detail.name,
    yearFilter,
    categoryLabel,
    current > 1 ? fill(t.common.pageNumber, { n: current }) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const query = new URLSearchParams();
  if (yearFilter) query.set("year", yearFilter);
  for (const value of selected) query.append("category", value);
  if (current > 1) query.set("page", String(current));
  const search = query.toString();

  const description = [
    fill(t.awards.records, { n: formatNumber(result.total, locale) }),
    result.detail.first_year && result.detail.last_year
      ? `${result.detail.first_year} – ${result.detail.last_year}`
      : null,
  ]
    .filter(Boolean)
    .join("  ·  ");

  return {
    title,
    description,
    alternates: { canonical: `/awards/${slug}${search ? `?${search}` : ""}` },
    openGraph: {
      title: `${title} · GFED`,
      description,
      type: "website",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function AwardPage({ params, searchParams }: Props) {
  const [{ slug }, { year, page, category }, { locale, t }] = await Promise.all([
    params,
    searchParams,
    getI18n(),
  ]);

  const current = Math.max(1, Number(page) || 1);
  const yearFilter = year && YEAR.test(year) ? year : undefined;
  const requested = category
    ? Array.isArray(category)
      ? category
      : [category]
    : [];

  const result = await loadWins(
    slug,
    yearFilter,
    categoryKey(requested),
    current,
  );
  if (!result) notFound();

  const { detail, total, rows } = result;
  const categories = detail.categories ?? [];
  const selected = requested.filter((value) => categories.includes(value));

  const bodyMeta = getAwardBodyMeta(slug);
  const title = bodyMeta?.name[locale] ?? detail.name;
  const span =
    detail.first_year && detail.last_year
      ? `${detail.first_year} – ${detail.last_year}`
      : null;

  // The awards API only carries English titles; borrow the localised one from
  // TMDB when it exists, falling back to the database title.
  const display = await mapWithConcurrency(rows, 8, async (win) => {
    const localized =
      locale === "zh" && win.movie.imdb_id
        ? (await findByImdbId(win.movie.imdb_id, locale).catch(() => null))
            ?.title
        : null;

    return { win, film: localized || win.movie.title || "—" };
  });

  return (
    <PendingNavProvider>
      <div className="shell py-10 sm:py-12">
        <header className="pb-6">
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
            {title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="text-[11.5px] tabular-nums text-text-tertiary">
              {[
                fill(t.awards.records, {
                  n: formatNumber(total, locale),
                }),
                span,
              ]
                .filter(Boolean)
                .join("  ·  ")}
            </p>
            <div className="flex items-center gap-2">
              {categories.length > 1 && (
                <CategoryFilter
                  basePath={`/awards/${slug}`}
                  year={yearFilter}
                  options={categories.map((value) => ({
                    value,
                    label: categoryName(value, locale),
                  }))}
                  selected={selected}
                  label={t.awards.category}
                  searchPlaceholder={t.awards.categorySearch}
                  clearLabel={t.awards.categoryClear}
                  allLabel={t.awards.categoryAll}
                  emptyLabel={t.awards.categoryEmpty}
                />
              )}
              <ParamSelect
                basePath={`/awards/${slug}`}
                param="year"
                value={yearFilter ?? "all"}
                allValue="all"
                keep={{ category: selected }}
                options={[
                  { value: "all", label: t.awards.allYears },
                  ...detail.years.map((value) => ({
                    value: String(value),
                    label: String(value),
                  })),
                ]}
                label={t.awards.year}
              />
            </div>
          </div>
        </header>

        <PendingDim>
          {rows.length === 0 ? (
            <p className="py-16 text-center text-ui text-text-tertiary">
              {t.awards.empty}
            </p>
          ) : (
            <ul className="mt-1">
              {display.map(({ win, film }, index) => {
                const href = win.movie.imdb_id
                  ? `/movie/${win.movie.imdb_id}`
                  : null;

                const row = (
                  <>
                    <span className="w-10 shrink-0 text-[11px] tabular-nums text-text-quaternary">
                      {win.year ?? "—"}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] text-text">
                        {win.category ? categoryName(win.category, locale) : "—"}
                      </p>
                      {win.recipient && (
                        <p className="mt-0.5 truncate text-[11.5px] text-text-tertiary">
                          {win.recipient}
                        </p>
                      )}
                      <p
                        className={`mt-0.5 truncate text-[12px] sm:hidden ${
                          href
                            ? "text-text-tertiary group-hover:text-brand"
                            : "text-text-quaternary"
                        }`}
                      >
                        {film}
                      </p>
                    </div>

                    <span
                      className={`hidden w-[13rem] shrink-0 truncate text-right text-[12.5px] transition-colors duration-150 sm:block ${
                        href
                          ? "text-text-secondary group-hover:text-brand"
                          : "text-text-quaternary"
                      }`}
                    >
                      {film}
                    </span>
                  </>
                );

                return (
                  <li
                    key={`${win.year}-${win.ceremony}-${win.category}-${index}`}
                    className="relative before:absolute before:inset-x-3 before:top-0 before:h-px before:bg-border-subtle before:content-[''] first:before:hidden"
                  >
                    {href ? (
                      <Link
                        href={href}
                        prefetch={false}
                        className="group relative flex items-baseline gap-3 rounded-md px-3 py-2.5 outline-none transition-colors duration-150 ease-soft hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-brand-ring before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-bottom-px before:rounded-md before:border before:border-border-subtle before:opacity-0 before:transition-opacity before:duration-150 before:content-[''] hover:before:opacity-100"
                      >
                        {row}
                      </Link>
                    ) : (
                      <div className="flex items-baseline gap-3 px-3 py-2.5">
                        {row}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </PendingDim>

        <Pagination
          basePath={`/awards/${slug}`}
          params={{ year: yearFilter, category: selected }}
          page={current}
          totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
          t={t}
        />

        <FeedbackLink
          label={t.common.feedback}
          locale={locale}
          page={`/awards/${slug}`}
          subjectType="award"
          subjectId={slug}
          subjectTitle={title}
        />
      </div>
    </PendingNavProvider>
  );
}
