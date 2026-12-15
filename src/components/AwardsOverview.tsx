import Link from "next/link";
import { getAwards } from "@/lib/awards";
import { awardRank, getAwardBodyMeta } from "@/lib/awardBodies";
import { fill, formatNumber } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import RowLink from "./RowLink";
import SectionHeading from "./SectionHeading";

const SHOWN = 6;

export default async function AwardsOverview() {
  const { locale, t } = await getI18n();
  const data = await getAwards().catch(() => null);
  const bodies = [...(data?.awards ?? [])]
    .sort(
      (a, b) =>
        awardRank(a.slug) - awardRank(b.slug) || b.wins_count - a.wins_count,
    )
    .slice(0, SHOWN);
  if (bodies.length === 0) return null;

  return (
    <section>
      <SectionHeading
        action={
          <Link
            href="/awards"
            prefetch={false}
            className="rounded-sm transition-colors duration-150 outline-none hover:text-brand focus-visible:ring-2 focus-visible:ring-brand-ring"
          >
            {t.common.viewAll}
          </Link>
        }
      >
        {t.home.awardsTitle}
      </SectionHeading>
      <p className="mt-3 text-[11.5px] text-text-tertiary">
        {t.home.awardsSubtitle}
      </p>

      <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
        {bodies.map((body) => {
          const meta = getAwardBodyMeta(body.slug);
          const span = body.first_year
            ? fill(t.awards.since, { year: body.first_year })
            : null;

          return (
            <RowLink
              key={body.slug}
              href={`/awards/${body.slug}`}
              title={meta?.name[locale] ?? body.name}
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
    </section>
  );
}
