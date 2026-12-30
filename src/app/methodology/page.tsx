import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { getAwardBodyMeta } from "@/lib/awardBodies";
import {
  BODY_WEIGHT,
  CLASS_WEIGHT,
  UNKNOWN_BODY_WEIGHT,
  type AwardClass,
} from "@/lib/awardWeights";
import { fill, formatNumber } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getListMeta } from "@/lib/lists";
import type { Locale } from "@/lib/prefs";
import { RATING_SOURCES } from "@/lib/ratings";
import {
  ACCLAIM_HALF,
  AUDIENCE_SOURCES,
  CRITIC_SOURCES,
  ERA_LIST_WEIGHT,
  GRADES,
  HONOUR_BONUS,
  LATEST_SHARE,
  LISTS,
  LIST_EVIDENCE_SCALE,
  LIST_FLOOR,
  WEIGHTS,
  type Source,
} from "@/lib/score";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.nav.methodology };
}

const percent = (value: number) => `${Math.round(value * 100)}%`;

const body = "text-[13px] leading-[1.75] text-text-secondary";
const microLabel = "mt-3 text-[11px] text-text-quaternary";

/** Sources the detail page does not render, so it has no label of its own. */
const EXTRA_SOURCE_LABELS: Record<string, Partial<Record<Locale, string>>> = {
  metacriticuser: { zh: "Metacritic 用户", en: "Metacritic users" },
};

function Dimension({
  title,
  aside,
  children,
}: {
  title: string;
  aside: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-[13.5px] font-medium text-text">{title}</h3>
        <span className="text-[11.5px] tabular-nums text-text-tertiary">
          {aside}
        </span>
      </div>
      <div className="mt-1.5 grid gap-2">{children}</div>
    </div>
  );
}

function Formula({ children }: { children: string }) {
  return (
    <p className="rounded-xs border border-border-subtle bg-surface-2 px-3 py-2 text-[12px] leading-[1.6] text-text-secondary">
      {children}
    </p>
  );
}

function PairRows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-1.5 grid gap-x-10 gap-y-1 text-[12.5px] sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-3">
          <dt className="text-text-secondary">{label}</dt>
          <dd className="tabular-nums text-text-tertiary">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function SourceTable({
  head,
  rows,
}: {
  head: [string, string, string, string];
  rows: [string, string, string, string][];
}) {
  const columns =
    "grid grid-cols-[minmax(0,1fr)_auto_auto_auto] gap-x-3 sm:grid-cols-[minmax(0,1fr)_4.5rem_3.5rem_5.5rem] sm:gap-x-4";
  return (
    <div className="mt-1">
      <div className={`${columns} text-[11px] text-text-quaternary`}>
        <span>{head[0]}</span>
        <span className="text-right whitespace-nowrap">{head[1]}</span>
        <span className="text-right whitespace-nowrap">{head[2]}</span>
        <span className="text-right whitespace-nowrap">{head[3]}</span>
      </div>
      <dl className="mt-1 grid gap-y-1 text-[12.5px]">
        {rows.map(([label, mean, weight, votes]) => (
          <div key={label} className={columns}>
            <dt className="truncate text-text-secondary">{label}</dt>
            <dd className="text-right tabular-nums text-text-tertiary">
              {mean}
            </dd>
            <dd className="text-right tabular-nums text-text-tertiary">
              {weight}
            </dd>
            <dd className="text-right tabular-nums text-text-tertiary">
              {votes}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default async function AboutPage() {
  const { locale, t } = await getI18n();
  const a = t.methodology;

  const sourceLabel = (key: string) =>
    RATING_SOURCES.find((source) => source.key === key)?.label[locale] ??
    EXTRA_SOURCE_LABELS[key]?.[locale] ??
    key;

  const sourceRows = (sources: Record<string, Source>) =>
    Object.entries(sources).map(
      ([key, source]) =>
        [
          sourceLabel(key),
          String(source.prior),
          source.weight.toFixed(2),
          formatNumber(source.minVotes, locale),
        ] as [string, string, string, string],
    );

  const sourceHead: [string, string, string, string] = [
    a.sourceHeader,
    a.meanHeader,
    a.weightHeader,
    a.votesHeader,
  ];

  // One row per list family; the first slug of a family supplies its title.
  const families = new Map<
    string,
    { slug: string; weight: number; eraLimited: boolean }
  >();
  for (const [slug, config] of Object.entries(LISTS)) {
    if (!families.has(config.family)) {
      families.set(config.family, {
        slug,
        weight: config.weight,
        eraLimited: Boolean(config.eraLimited),
      });
    }
  }
  const listRows = [...families.values()]
    .sort((x, y) => y.weight - x.weight)
    .map(
      (list) =>
        [
          getListMeta(list.slug)?.title[locale] ?? list.slug,
          (
            list.weight * (list.eraLimited ? ERA_LIST_WEIGHT : 1)
          ).toFixed(2),
        ] as [string, string],
    );

  const classRows = (Object.entries(CLASS_WEIGHT) as [AwardClass, number][])
    .sort((x, y) => y[1] - x[1])
    .map(
      ([name, weight]) =>
        [a.awardClasses[name], weight.toFixed(2)] as [string, string],
    );

  const bodyRows = Object.entries(BODY_WEIGHT)
    .sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))
    .map(
      ([slug, weight]) =>
        [getAwardBodyMeta(slug)?.name[locale] ?? slug, weight.toFixed(2)] as [
          string,
          string,
        ],
    );

  const gradeRows = GRADES.map((entry, index) => {
    const upper = index === 0 ? 100 : GRADES[index - 1].min - 1;
    return [
      entry.grade,
      entry.min === 0
        ? `< ${GRADES[index - 1].min}`
        : `${entry.min} – ${upper}`,
    ] as [string, string];
  });

  return (
    <div className="shell py-10 sm:py-14">
      <header className="max-w-2xl">
        <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
          {t.nav.methodology}
        </h1>
        <p className="mt-4 text-[13.5px] leading-[1.75] text-text-secondary">
          {fill(a.scoreLead, {
            audience: percent(WEIGHTS.audience),
            critic: percent(WEIGHTS.critic),
            audienceShare: percent(
              WEIGHTS.audience / (WEIGHTS.audience + WEIGHTS.critic),
            ),
            criticShare: percent(
              WEIGHTS.critic / (WEIGHTS.audience + WEIGHTS.critic),
            ),
            bonus: Math.round(HONOUR_BONUS * 100),
          })}
        </p>
      </header>

      <section className="mt-10 max-w-2xl">
        <h2 className="text-[15px] font-medium text-text">{a.scoreTitle}</h2>

        <div className="mt-4 grid gap-6">
          <Dimension
            title={a.audienceTitle}
            aside={`${a.rawWeight} ${percent(WEIGHTS.audience)}`}
          >
            <p className={body}>{a.audienceBody}</p>
            <SourceTable
              head={sourceHead}
              rows={sourceRows(AUDIENCE_SOURCES)}
            />
          </Dimension>

          <Dimension
            title={a.criticTitle}
            aside={`${a.rawWeight} ${percent(WEIGHTS.critic)}`}
          >
            <p className={body}>{a.criticBody}</p>
            <SourceTable head={sourceHead} rows={sourceRows(CRITIC_SOURCES)} />
          </Dimension>

          <div>
            <h3 className="text-[13.5px] font-medium text-text">
              {a.shrinkTitle}
            </h3>
            <p className={`mt-1.5 ${body}`}>{a.shrinkBody}</p>
            <div className="mt-2">
              <Formula>{a.shrinkFormula}</Formula>
            </div>
          </div>

          <Dimension
            title={a.acclaimTitle}
            aside={fill(a.bonusAside, {
              points: Math.round(HONOUR_BONUS * 100),
            })}
          >
            <p className={body}>
              {fill(a.acclaimBody, { half: ACCLAIM_HALF })}
            </p>
            <Formula>{fill(a.acclaimFormula, { half: ACCLAIM_HALF })}</Formula>
            <p className={body}>
              {fill(a.acclaimRule, {
                bonus: percent(HONOUR_BONUS),
              })}
            </p>
          </Dimension>
        </div>
      </section>

      <section className="mt-10 max-w-2xl">
        <h2 className="text-[15px] font-medium text-text">
          {a.conversionTitle}
        </h2>

        <div className="mt-4 grid gap-6">
          <div>
            <h3 className="text-[13.5px] font-medium text-text">
              {a.listsTitle}
            </h3>
            <p className={`mt-1.5 ${body}`}>
              {fill(a.listsBody, {
                floor: percent(LIST_FLOOR),
                latest: percent(LATEST_SHARE),
                scale: LIST_EVIDENCE_SCALE,
                eraWeight: percent(ERA_LIST_WEIGHT),
              })}
            </p>
            <div className="mt-2">
              <Formula>{a.listFormula}</Formula>
            </div>

            <p className={microLabel}>{a.listsWeights}</p>
            <PairRows rows={listRows} />
          </div>

          <div>
            <h3 className="text-[13.5px] font-medium text-text">
              {a.awardsTitle}
            </h3>
            <p className={`mt-1.5 ${body}`}>
              {fill(a.awardsBody, {
                unknown: UNKNOWN_BODY_WEIGHT.toFixed(2),
              })}
            </p>
            <div className="mt-2">
              <Formula>{a.awardFormula}</Formula>
            </div>
            <div className="mt-2">
              <Formula>{a.awardTotalFormula}</Formula>
            </div>

            <p className={microLabel}>{a.classesWeights}</p>
            <PairRows rows={classRows} />

            <p className={microLabel}>{a.bodiesWeights}</p>
            <PairRows rows={bodyRows} />
          </div>
        </div>
      </section>

      <section className="mt-10 max-w-2xl">
        <h2 className="text-[15px] font-medium text-text">{a.gradeTitle}</h2>
        <p className={`mt-3 ${body}`}>{a.gradeBody}</p>

        <div className="mt-3">
          <div className="flex items-baseline justify-between gap-3 text-[11px] text-text-quaternary">
            <span>{a.gradeHeader}</span>
            <span>{a.rangeHeader}</span>
          </div>
          <dl className="mt-1 grid gap-y-1 text-[12.5px]">
            {gradeRows.map(([grade, range]) => (
              <div
                key={grade}
                className="flex items-baseline justify-between gap-3"
              >
                <dt className="text-text-secondary">{grade}</dt>
                <dd className="tabular-nums text-text-tertiary">{range}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ul className={`mt-4 grid gap-2 ${body}`}>
          <li>{a.noteCoverage}</li>
          <li>{a.noteSources}</li>
          <li>{a.noteUpdates}</li>
        </ul>
      </section>

      <section className="mt-12 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noreferrer"
          className="block shrink-0 self-start rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-ring sm:self-center"
        >
          <Image
            src="/ratings/tmdb.svg"
            alt="TMDB"
            width={185}
            height={133}
            unoptimized
            className="h-7 w-auto sm:h-6"
          />
        </a>
        <p className="text-[12px] leading-[1.6] text-text-secondary">
          This website uses TMDB and the TMDB APIs but is not endorsed,
          certified, or otherwise approved by TMDB.
        </p>
      </section>
    </div>
  );
}
