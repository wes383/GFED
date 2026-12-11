import type { Metadata } from "next";
import FeedbackLink from "@/components/FeedbackLink";
import RowLink from "@/components/RowLink";
import { getAwards } from "@/lib/awards";
import { awardRank, getAwardBodyMeta } from "@/lib/awardBodies";
import { fill, formatNumber } from "@/lib/format";
import { getI18n } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  const data = await getAwards().catch(() => null);
  const description = data
    ? fill(t.awards.subtitle, { n: data.awards.length })
    : t.site.description;

  return {
    title: t.awards.title,
    description,
    alternates: { canonical: "/awards" },
    openGraph: {
      title: `${t.awards.title} · GFED`,
      description,
      type: "website",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function AwardsPage() {
  const { locale, t } = await getI18n();
  const data = await getAwards();
  const bodies = [...(data?.awards ?? [])].sort(
    (a, b) =>
      awardRank(a.slug) - awardRank(b.slug) || b.wins_count - a.wins_count,
  );

  return (
    <div className="shell py-10 sm:py-14">
      <header className="max-w-2xl">
        <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
          {t.awards.title}
        </h1>
      </header>

      {bodies.length === 0 ? (
        <p className="py-16 text-center text-ui text-text-tertiary">
          {t.awards.empty}
        </p>
      ) : (
        <ul className="mt-8">
          {bodies.map((body) => {
            const meta = getAwardBodyMeta(body.slug);
            const span =
              body.first_year && body.last_year
                ? `${body.first_year} – ${body.last_year}`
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

      <FeedbackLink
        label={t.common.feedback}
        locale={locale}
        page="/awards"
        subjectType="page"
      />
    </div>
  );
}
