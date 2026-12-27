import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { getI18n } from "@/lib/i18n";
import { SCORING_SNAPSHOT_2026_12_16 } from "@/lib/scoringSnapshot";

const SNAPSHOT_PATH = "/about/scoring/2026-12-16";
const SNAPSHOT = SCORING_SNAPSHOT_2026_12_16;

const body = "text-[13px] leading-[1.75] text-text-secondary";
const microLabel = "mt-3 text-[11px] text-text-quaternary";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getI18n();
  const c = SNAPSHOT.copy[locale];
  return {
    title: `${c.title} · ${c.edition}`,
    description: c.intro,
    alternates: { canonical: SNAPSHOT_PATH },
  };
}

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

export default async function ScoringSnapshotPage() {
  const { locale } = await getI18n();
  const c = SNAPSHOT.copy[locale];
  const sourceHead: [string, string, string, string] = [
    c.sourceHeader,
    c.meanHeader,
    c.weightHeader,
    c.votesHeader,
  ];

  return (
    <div className="shell py-10 sm:py-14">
      <header className="max-w-2xl">
        <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
          {c.title}
        </h1>
        <p className="mt-2 text-[12px] leading-relaxed tabular-nums text-text-quaternary">
          {c.edition}
        </p>
        <p className="mt-4 text-[13.5px] leading-[1.75] text-text-secondary">
          {c.intro}
        </p>
        <p className="mt-3 text-[12.5px] leading-relaxed">
          <Link
            href="/about"
            className="rounded-[2px] text-text-secondary underline underline-offset-2 outline-none transition-colors duration-150 hover:text-brand focus-visible:ring-2 focus-visible:ring-brand-ring active:text-brand"
          >
            {c.aboutLink}
          </Link>
        </p>
      </header>

      <section className="mt-10 max-w-2xl">
        <h2 className="text-[15px] font-medium text-text">{c.scoreTitle}</h2>
        <p className="mt-3 text-[13.5px] leading-[1.75] text-text-secondary">
          {c.scoreLead}
        </p>

        <div className="mt-4 grid gap-6">
          <Dimension title={c.audienceTitle} aside={c.audienceAside}>
            <p className={body}>{c.audienceBody}</p>
            <SourceTable head={sourceHead} rows={SNAPSHOT.audienceRows[locale]} />
          </Dimension>

          <Dimension title={c.criticTitle} aside={c.criticAside}>
            <p className={body}>{c.criticBody}</p>
            <SourceTable head={sourceHead} rows={SNAPSHOT.criticRows[locale]} />
          </Dimension>

          <div>
            <h3 className="text-[13.5px] font-medium text-text">
              {c.shrinkTitle}
            </h3>
            <p className={`mt-1.5 ${body}`}>{c.shrinkBody}</p>
            <div className="mt-2">
              <Formula>{c.shrinkFormula}</Formula>
            </div>
          </div>

          <Dimension title={c.acclaimTitle} aside={c.bonusAside}>
            <p className={body}>{c.acclaimBody}</p>
            <Formula>{c.acclaimFormula}</Formula>
            <p className={body}>{c.acclaimRule}</p>
          </Dimension>
        </div>
      </section>

      <section className="mt-10 max-w-2xl">
        <h2 className="text-[15px] font-medium text-text">
          {c.conversionTitle}
        </h2>

        <div className="mt-4 grid gap-6">
          <div>
            <h3 className="text-[13.5px] font-medium text-text">
              {c.listsTitle}
            </h3>
            <p className={`mt-1.5 ${body}`}>{c.listsBody}</p>
            <div className="mt-2">
              <Formula>{c.listFormula}</Formula>
            </div>

            <p className={microLabel}>{c.listsWeights}</p>
            <PairRows rows={SNAPSHOT.listRows[locale]} />
          </div>

          <div>
            <h3 className="text-[13.5px] font-medium text-text">
              {c.awardsTitle}
            </h3>
            <p className={`mt-1.5 ${body}`}>{c.awardsBody}</p>
            <div className="mt-2">
              <Formula>{c.awardFormula}</Formula>
            </div>
            <div className="mt-2">
              <Formula>{c.awardTotalFormula}</Formula>
            </div>

            <p className={microLabel}>{c.classesWeights}</p>
            <PairRows rows={SNAPSHOT.classRows[locale]} />

            <p className={microLabel}>{c.bodiesWeights}</p>
            <PairRows rows={SNAPSHOT.bodyRows[locale]} />
          </div>
        </div>
      </section>

      <section className="mt-10 max-w-2xl">
        <h2 className="text-[15px] font-medium text-text">{c.gradeTitle}</h2>
        <p className={`mt-3 ${body}`}>{c.gradeBody}</p>

        <div className="mt-3">
          <div className="flex items-baseline justify-between gap-3 text-[11px] text-text-quaternary">
            <span>{c.gradeHeader}</span>
            <span>{c.rangeHeader}</span>
          </div>
          <dl className="mt-1 grid gap-y-1 text-[12.5px]">
            {SNAPSHOT.gradeRows.map(([grade, range]) => (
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
          <li>{c.noteCoverage}</li>
          <li>{c.noteSources}</li>
          <li>{c.noteUpdates}</li>
        </ul>
      </section>
    </div>
  );
}