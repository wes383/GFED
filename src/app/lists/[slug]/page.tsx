import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ParamSelect from "@/components/ParamSelect";
import { PendingDim, PendingNavProvider } from "@/components/PendingNav";
import FeedbackLink from "@/components/FeedbackLink";
import MovieCard from "@/components/MovieCard";
import Pagination from "@/components/Pagination";
import RankRange from "@/components/RankRange";
import YearStep from "@/components/YearStep";
import { getList } from "@/lib/awards";
import { mapWithConcurrency } from "@/lib/concurrency";
import { fill } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getListMeta, listSectionKey } from "@/lib/lists";
import type { Locale } from "@/lib/prefs";
import { findByImdbId, posterUrl } from "@/lib/tmdb";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 60;
/** API maximum page size; large enough to fetch any annual edition whole. */
const ANNUAL_FETCH_LIMIT = 500;

/** Sections used by split lists such as Kinema Junpo's two annual top tens. */
const SECTION_LABELS: Record<string, Record<Locale, string>> = {
  "Japanese films": { zh: "日本电影", en: "Japanese films" },
  "Foreign films": { zh: "外国电影", en: "Foreign films" },
  Released: { zh: "已发行", en: "Released" },
  Undistributed: { zh: "未发行", en: "Undistributed" },
  US: { zh: "美国版", en: "US edition" },
  UK: { zh: "英国版", en: "UK edition" },
};

/** Display order for split lists; unknown sections keep API order after these. */
const SECTION_ORDER = [
  "Japanese films",
  "Foreign films",
  "Released",
  "Undistributed",
  "US",
  "UK",
];

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ edition?: string; page?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const [{ slug }, { edition, page }, { locale, t }] = await Promise.all([
    params,
    searchParams,
    getI18n(),
  ]);
  const meta = getListMeta(slug);
  if (!meta) return { title: "GFED" };

  const current = meta.annual ? 1 : Math.max(1, Number(page) || 1);
  const editionLabel = edition?.trim() || null;
  const title = [
    meta.title[locale],
    editionLabel,
    current > 1 ? fill(t.common.pageNumber, { n: current }) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const query = new URLSearchParams();
  if (editionLabel) query.set("edition", editionLabel);
  if (current > 1) query.set("page", String(current));
  const search = query.toString();
  const description = meta.description[locale];

  return {
    title,
    description,
    alternates: { canonical: `/lists/${slug}${search ? `?${search}` : ""}` },
    openGraph: {
      title: `${title} · GFED`,
      description,
      type: "website",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function ListPage({ params, searchParams }: Props) {
  const [{ slug }, { edition, page }, { locale, t }] = await Promise.all([
    params,
    searchParams,
    getI18n(),
  ]);

  const meta = getListMeta(slug);
  if (!meta) notFound();

  // Split annual sub-lists (US/UK, Released/Undistributed) restart their ranks
  // and can exceed 60 rows; paginating by 60 cuts each section in half.
  const current = meta.annual ? 1 : Math.max(1, Number(page) || 1);
  const pageSize = meta.annual ? ANNUAL_FETCH_LIMIT : PAGE_SIZE;
  const list = await getList(slug, {
    edition,
    limit: pageSize,
    offset: (current - 1) * pageSize,
  });
  if (!list) notFound();

  const entries = await mapWithConcurrency(list.entries, 8, async (entry) => ({
    entry,
    tmdb: entry.movie.imdb_id
      ? await findByImdbId(entry.movie.imdb_id, locale).catch(() => null)
      : null,
  }));

  // Some lists start at #1001 (TSPDT's second half), so the range labels are
  // shifted by the rank of the first entry on the first page.
  const firstRank = list.entries[0]?.rank;
  const rankOffset =
    firstRank == null
      ? 0
      : Math.max(0, firstRank - 1 - (current - 1) * pageSize);

  // Split lists such as Kinema Junpo's two annual top tens are shown as
  // separate blocks instead of interleaving their ranks.
  const sections: {
    key: string;
    label: string | null;
    items: typeof entries;
  }[] = [];
  for (const item of entries) {
    const key = listSectionKey(slug, item.entry.section);
    let group = sections.find((section) => section.key === key);
    if (!group) {
      group = {
        key,
        label: key ? (SECTION_LABELS[key]?.[locale] ?? key) : null,
        items: [],
      };
      sections.push(group);
    }
    group.items.push(item);
  }

  sections.sort(
    (a, b) =>
      (SECTION_ORDER.indexOf(a.key) + 1 || 99) -
      (SECTION_ORDER.indexOf(b.key) + 1 || 99),
  );

  // Decade entries such as `2010s` sit between the years in the dropdown, so
  // they step into the first two years of the decade instead of by one year.
  const years = meta.annual
    ? list.available_editions
        .filter((edition) => /^\d{4}$/.test(edition))
        .sort((a, b) => Number(a) - Number(b))
    : [];
  const yearHref = (year: string | undefined) =>
    year ? `/lists/${slug}?edition=${encodeURIComponent(year)}` : null;
  const decade = /^(\d{4})s$/.exec(list.edition);
  const yearIndex = years.indexOf(list.edition);

  let prevYear: string | undefined;
  let nextYear: string | undefined;
  if (decade) {
    const first = decade[1];
    const second = String(Number(first) + 1);
    prevYear = years.includes(first) ? first : undefined;
    nextYear = years.includes(second) ? second : undefined;
  } else {
    prevYear = yearIndex > 0 ? years[yearIndex - 1] : undefined;
    nextYear =
      yearIndex >= 0 && yearIndex < years.length - 1
        ? years[yearIndex + 1]
        : undefined;
  }

  return (
    <PendingNavProvider>
      <div className="shell py-10 sm:py-12">
        <header className="pb-6">
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
            {meta.title[locale]}
          </h1>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="text-[11.5px] tabular-nums text-text-tertiary">
              {fill(t.lists.entries, { n: list.total })}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {list.total > pageSize && (
                <RankRange
                  basePath={`/lists/${slug}`}
                  params={{ edition: list.edition }}
                  total={list.total}
                  pageSize={pageSize}
                  page={current}
                  offset={rankOffset}
                  label={t.lists.rankJump}
                />
              )}
              <div className="flex items-center gap-2">
                {meta.annual && (
                  <YearStep
                    href={yearHref(prevYear)}
                    label={t.lists.prevYear}
                    direction="prev"
                  />
                )}
                <ParamSelect
                  basePath={`/lists/${slug}`}
                  param="edition"
                  value={list.edition}
                  options={list.available_editions.map((edition) => ({
                    value: edition,
                    label: edition,
                  }))}
                  label={meta.annual ? t.lists.year : t.lists.edition}
                />
                {meta.annual && (
                  <YearStep
                    href={yearHref(nextYear)}
                    label={t.lists.nextYear}
                    direction="next"
                  />
                )}
              </div>
            </div>
          </div>
        </header>

        <PendingDim>
          <div className="mt-8 space-y-10">
            {sections.map((section) => (
              <section key={section.key || "all"}>
                {section.label && (
                  <h2 className="text-[13.5px] font-medium text-text">
                    {section.label}
                  </h2>
                )}

                <div
                  className={cn(
                    "grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6",
                    section.label && "mt-4",
                  )}
                >
                  {section.items.map(({ entry, tmdb }, index) => (
                    <MovieCard
                      key={`${entry.movie.imdb_id ?? entry.movie.title}-${entry.rank}`}
                      href={
                        tmdb
                          ? `/movie/${tmdb.id}`
                          : entry.movie.imdb_id
                            ? `/movie/${entry.movie.imdb_id}`
                            : `/search?q=${encodeURIComponent(entry.movie.title)}`
                      }
                      title={tmdb?.title ?? entry.movie.title}
                      meta={[
                        entry.movie.year,
                        entry.movie.director,
                        entry.points != null
                          ? `${t.movie.points} ${entry.points}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      poster={posterUrl(tmdb?.poster_path ?? null, "w342")}
                      badge={`#${entry.rank}`}
                      priority={section === sections[0] && index < 6}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </PendingDim>

        <Pagination
          basePath={`/lists/${slug}`}
          params={{ edition: list.edition }}
          page={current}
          totalPages={Math.max(1, Math.ceil(list.total / pageSize))}
          t={t}
        />

        <FeedbackLink
          label={t.common.feedback}
          locale={locale}
          page={`/lists/${slug}`}
          subjectType="list"
          subjectId={slug}
          subjectTitle={meta.title[locale]}
        />
      </div>
    </PendingNavProvider>
  );
}
