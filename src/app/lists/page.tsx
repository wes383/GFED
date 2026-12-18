import type { Metadata } from "next";
import FeedbackLink from "@/components/FeedbackLink";
import FilterTabs from "@/components/FilterTabs";
import { PendingDim, PendingNavProvider } from "@/components/PendingNav";
import RowLink from "@/components/RowLink";
import { fill } from "@/lib/format";
import { getI18n, type Dictionary } from "@/lib/i18n";
import {
  isListType,
  LISTS,
  type ListType,
} from "@/lib/lists";

interface Props {
  searchParams: Promise<{ type?: string }>;
}

function typeLabel(type: ListType, t: Dictionary) {
  if (type === "all-time") return t.lists.filterAllTime;
  if (type === "annual") return t.lists.filterAnnual;
  return t.lists.filterCentury;
}

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const [{ type }, { t }] = await Promise.all([searchParams, getI18n()]);
  const filter = isListType(type) ? type : undefined;
  const title = filter
    ? `${typeLabel(filter, t)} · ${t.lists.title}`
    : t.lists.title;

  return {
    title,
    description: t.lists.subtitle,
    alternates: { canonical: `/lists${filter ? `?type=${filter}` : ""}` },
    openGraph: {
      title: `${title} · GFED`,
      description: t.lists.subtitle,
      type: "website",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function ListsPage({ searchParams }: Props) {
  const [{ type }, { locale, t }] = await Promise.all([
    searchParams,
    getI18n(),
  ]);
  const filter = isListType(type) ? type : undefined;
  const shown = filter
    ? LISTS.filter((list) => list.type === filter)
    : LISTS;
  const countOf = (value: ListType) =>
    LISTS.filter((list) => list.type === value).length;

  return (
    <PendingNavProvider>
      <div className="shell py-10 sm:py-14">
        <header className="max-w-2xl">
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
            {t.lists.title}
          </h1>
          <div className="mt-5">
            <FilterTabs
              basePath="/lists"
              param="type"
              selected={filter ?? "all"}
              label={t.lists.filterLabel}
              options={[
                {
                  value: "all",
                  label: t.lists.filterAll,
                  count: LISTS.length,
                },
                {
                  value: "all-time",
                  label: t.lists.filterAllTime,
                  count: countOf("all-time"),
                },
                {
                  value: "annual",
                  label: t.lists.filterAnnual,
                  count: countOf("annual"),
                },
                {
                  value: "century",
                  label: t.lists.filterCentury,
                  count: countOf("century"),
                },
              ]}
            />
          </div>
        </header>

        <PendingDim>
          <ul className="mt-8">
            {shown.map((list) => {
              // Only the start year is shown: the end year would go stale as soon
              // as the API gains a new edition.
              const [startYear] = list.yearRange.split(/\s*[–-]\s*/);
              const span = list.yearRange.includes("–")
                ? fill(t.lists.since, { year: startYear })
                : startYear;

              return (
                <RowLink
                  key={list.slug}
                  href={`/lists/${list.slug}`}
                  title={list.title[locale]}
                  description={list.description[locale]}
                  meta={
                    list.annual
                      ? span
                      : `${fill(
                          list.editions === 1
                            ? t.lists.editionsOne
                            : t.lists.editions,
                          { n: list.editions },
                        )} · ${span}`
                  }
                />
              );
            })}
          </ul>
        </PendingDim>

        <FeedbackLink
          label={t.common.feedback}
          locale={locale}
          page="/lists"
          subjectType="page"
        />
      </div>
    </PendingNavProvider>
  );
}