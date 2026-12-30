import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { MovieScore } from "@/lib/score";
import SectionHeading from "./SectionHeading";

interface Props {
  score: MovieScore;
  t: Dictionary;
  /** Ratings could not be fetched, so the empty score is not a data gap. */
  unavailable?: boolean;
}

export default function ScorePanel({ score, t, unavailable }: Props) {
  const confidence = {
    high: t.movie.confidenceHigh,
    medium: t.movie.confidenceMedium,
    low: t.movie.confidenceLow,
  }[score.confidence];

  const rows = [
    { key: "audience", label: t.movie.audienceScore, value: score.audience },
    { key: "critic", label: t.movie.criticScore, value: score.critic },
    { key: "acclaim", label: t.movie.acclaimScore, value: score.acclaim },
  ];

  return (
    <section>
      <SectionHeading
        aside={
          <span>
            {confidence}
            {" · "}
            <Link
              href="/methodology"
              className="relative rounded-sm transition-colors duration-150 outline-none after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] hover:text-brand focus-visible:ring-2 focus-visible:ring-brand-ring active:text-brand sm:after:hidden"
            >
              {t.movie.scoreMethod}
            </Link>
          </span>
        }
      >
        {t.movie.gfedScore}
      </SectionHeading>

      {score.total === null ? (
        <p className="py-4 text-ui text-text-tertiary">
          {unavailable ? t.movie.ratingsUnavailable : t.movie.noScore}
        </p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-x-12 gap-y-6">
            <p className="flex items-baseline gap-3">
              <span className="text-[44px] leading-none font-semibold tracking-[-0.02em] tabular-nums text-text">
                {score.total}
              </span>
              <span className="text-[13px] font-medium text-text-tertiary">
                / 100
              </span>
              {score.grade && (
                <span className="inline-flex size-7 items-center justify-center rounded-xs border border-border text-[13px] font-semibold text-brand">
                  {score.grade}
                </span>
              )}
            </p>

            <dl className="grid gap-2.5">
              {rows.map((row) => (
                <div
                  key={row.key}
                  className="grid grid-cols-[5.5rem_2.5rem_7rem] items-center gap-3 text-[12.5px]"
                >
                  <dt className="text-text-tertiary">{row.label}</dt>
                  <dd className="text-right tabular-nums text-text">
                    {row.value === null ? "—" : Math.round(row.value)}
                  </dd>
                  <dd
                    aria-hidden
                    className="h-1 overflow-hidden rounded-full bg-surface-3"
                  >
                    <div
                      className="h-full bg-brand"
                      style={{ width: `${row.value ?? 0}%` }}
                    />
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="mt-4 text-[11.5px] tabular-nums text-text-tertiary">
            {t.movie.scoreBase}{" "}
            {score.base === null ? "—" : score.base.toFixed(1)}
            {" + "}
            {t.movie.scoreBonus} {score.bonus.toFixed(1)}
          </p>
        </>
      )}
    </section>
  );
}
