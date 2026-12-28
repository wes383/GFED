import type { Metadata } from "next";
import FeedbackLink from "@/components/FeedbackLink";
import FilterTabs from "@/components/FilterTabs";
import { PendingDim, PendingNavProvider } from "@/components/PendingNav";
import RowLink from "@/components/RowLink";
import { getLists } from "@/lib/awards";
import { fill } from "@/lib/format";
import { getI18n, type Dictionary } from "@/lib/i18n";
import {
  isListType,
  LISTS,
  resolveListEditionMeta,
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
  const [{ type }, { locale, t }, catalog] = await Promise.all([
    searchParams,
    getI18n(),
    getLists().catch(() => null),
  ]);
  const catalogBySlug = new Map(
    (catalog?.lists ?? []).map((item) => [item.slug, item]),
  );
  const filter = isListType(type) ? type : undefined;
  const shown = filter
    ? LISTS.filter((list) => list.type === filter)
    : LISTS;
  const countOf = (value: ListType) =>
    LISTS.filter((list) => list.type === value).length;

  return (
    <PendingNavProvider>
      <div className="shell py-10 sm:py-14">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
            {t.lists.title}
          </h1>
          <FilterTabs
            basePath="/lists"
            param="type"
            selected={filter ?? "all"}
            label={t.lists.filterLabel}
            options={[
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
        </header>

        <PendingDim>
          <ul className="mt-8">
            {shown.map((list) => {
              const meta = resolveListEditionMeta(
                list,
                catalogBySlug.get(list.slug),
              );
              return (
                <RowLink
                  key={list.slug}
                  href={`/lists/${list.slug}`}
                  title={list.title[locale]}
                  description={list.description[locale]}
                  meta={
                    list.annual
                      ? meta.yearRange
                      : `${fill(
                          meta.editions === 1
                            ? t.lists.editionsOne
                            : t.lists.editions,
                          { n: meta.editions },
                        )} · ${meta.yearRange}`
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