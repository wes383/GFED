import type { Metadata } from "next";
import FeedbackLink from "@/components/FeedbackLink";
import FilterTabs from "@/components/FilterTabs";
import { PendingDim, PendingNavProvider } from "@/components/PendingNav";
import RowLink from "@/components/RowLink";
import { getAwards, type AwardBody } from "@/lib/awards";
import { awardRank, getAwardBodyMeta } from "@/lib/awardBodies";
import { fill, formatNumber } from "@/lib/format";
import { getI18n } from "@/lib/i18n";

interface Props {
  searchParams: Promise<{ kind?: string }>;
}

type AwardKind = AwardBody["kind"];

function parseKind(value: string | undefined): AwardKind | undefined {
  return value === "award" || value === "festival" ? value : undefined;
}

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const [{ kind }, { t }] = await Promise.all([searchParams, getI18n()]);
  const data = await getAwards().catch(() => null);
  const description = data
    ? fill(t.awards.subtitle, { n: data.awards.length })
    : t.site.description;
  const filter = parseKind(kind);
  const title = filter
    ? `${
        filter === "award" ? t.awards.filterAward : t.awards.filterFestival
      } · ${t.awards.title}`
    : t.awards.title;

  return {
    title,
    description,
    alternates: { canonical: `/awards${filter ? `?kind=${filter}` : ""}` },
    openGraph: {
      title: `${title} · GFED`,
      description,
      type: "website",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function AwardsPage({ searchParams }: Props) {
  const [{ kind }, { locale, t }] = await Promise.all([
    searchParams,
    getI18n(),
  ]);
  const data = await getAwards();
  const bodies = [...(data?.awards ?? [])].sort(
    (a, b) =>
      awardRank(a.slug) - awardRank(b.slug) || b.wins_count - a.wins_count,
  );
  const filter = parseKind(kind);
  const shown = filter
    ? bodies.filter((body) => body.kind === filter)
    : bodies;
  const awardCount = bodies.filter((body) => body.kind === "award").length;
  const festivalCount = bodies.filter(
    (body) => body.kind === "festival",
  ).length;

  return (
    <PendingNavProvider>
      <div className="shell py-10 sm:py-14">
        <header className="max-w-2xl">
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
            {t.awards.title}
          </h1>
          <div className="mt-5">
            <FilterTabs
              basePath="/awards"
              param="kind"
              selected={filter ?? "all"}
              label={t.awards.filterLabel}
              options={[
                {
                  value: "all",
                  label: t.awards.filterAll,
                  count: bodies.length,
                },
                {
                  value: "award",
                  label: t.awards.filterAward,
                  count: awardCount,
                },
                {
                  value: "festival",
                  label: t.awards.filterFestival,
                  count: festivalCount,
                },
              ]}
            />
          </div>
        </header>

        <PendingDim>
          {shown.length === 0 ? (
            <p className="py-16 text-center text-ui text-text-tertiary">
              {t.awards.empty}
            </p>
          ) : (
            <ul className="mt-8">
              {shown.map((body) => {
                const meta = getAwardBodyMeta(body.slug);
                const span = body.first_year
                  ? fill(t.awards.since, { year: body.first_year })
                  : null;

                return (
                  <RowLink
                    key={body.slug}
                    href={`/awards/${body.slug}`}
                    title={meta?.name[locale] ?? body.name}
                    titleAlt={locale === "zh" ? body.name : undefined}
                    description={meta?.description[locale]}
                    meta={[
                      fill(t.awards.wins, {
                        n: formatNumber(body.wins_count, locale),
                      }),
                      span,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  />
                );
              })}
            </ul>
          )}
        </PendingDim>

        <FeedbackLink
          label={t.common.feedback}
          locale={locale}
          page="/awards"
          subjectType="page"
        />
      </div>
    </PendingNavProvider>
  );
}