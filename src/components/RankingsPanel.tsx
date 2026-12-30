"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Ranking } from "@/lib/awards";
import { fill } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import { getListMeta, listSectionKey } from "@/lib/lists";
import { readLatestOnly, subscribeLatestOnly } from "@/lib/preference";
import type { Locale } from "@/lib/prefs";
import LatestOnlyToggle from "./LatestOnlyToggle";
import RankTrend from "./RankTrend";
import SectionHeading from "./SectionHeading";

interface Props {
  rankings: Ranking[];
  locale: Locale;
  t: Dictionary;
}

/** Segment labels used by older Sight & Sound editions. */
const SECTIONS: Record<string, Record<Locale, string>> = {
  top: { zh: "主榜", en: "Top" },
  "runner-up": { zh: "次选", en: "Runner-up" },
  "Japanese films": { zh: "日本电影", en: "Japanese films" },
  "Foreign films": { zh: "外国电影", en: "Foreign films" },
  Released: { zh: "已发行", en: "Released" },
  Undistributed: { zh: "未发行", en: "Undistributed" },
  US: { zh: "美国版", en: "US edition" },
  UK: { zh: "英国版", en: "UK edition" },
};

export default function RankingsPanel({ rankings, locale, t }: Props) {
  const latestOnly = useSyncExternalStore(
    subscribeLatestOnly,
    readLatestOnly,
    () => false,
  );
  const groups = new Map<string, Ranking[]>();
  for (const ranking of rankings) {
    const items = groups.get(ranking.list_slug) ?? [];
    items.push(ranking);
    groups.set(ranking.list_slug, items);
  }

  // Keep the newest edition of every list; ties (same edition, two segments)
  // are all kept.
  const shown = [...groups].map(([slug, items]) => {
    if (!latestOnly) return [slug, items] as const;

    const newest = items.reduce(
      (current, item) =>
        item.edition.localeCompare(current) > 0 ? item.edition : current,
      items[0].edition,
    );

    return [slug, items.filter((item) => item.edition === newest)] as const;
  });

  return (
    <section>
      <SectionHeading aside={<LatestOnlyToggle label={t.movie.latestOnly} />}>
        {t.movie.rankings}
      </SectionHeading>

      <div className="mt-4 grid gap-x-10 sm:grid-cols-2">
        {shown.map(([slug, items]) => {
          const ordered = [...items].sort(
            (a, b) => a.edition.localeCompare(b.edition) || a.rank - b.rank,
          );
          // Two sections of the same edition (US/UK) zigzag a single rank line,
          // so only chart single-section histories across distinct editions.
          const singleSection =
            new Set(items.map((item) => item.section)).size === 1;
          const editionCount = new Set(items.map((item) => item.edition)).size;
          const summary = fill(t.movie.trend, {
            n: editionCount,
            rank: Math.min(...items.map((item) => item.rank)),
          });

          return (
            <div key={slug} className="py-3.5">
              <h3 className="max-w-full text-ui font-medium">
                <Link
                  href={`/lists/${slug}`}
                  prefetch={false}
                  className="inline-flex max-w-full items-center rounded-sm text-text transition-colors duration-150 outline-none hover:text-brand focus-visible:ring-2 focus-visible:ring-brand-ring active:text-brand"
                >
                  <span className="truncate">
                    {getListMeta(slug)?.title[locale] ?? items[0].list_title}
                  </span>
                </Link>
              </h3>

              {editionCount >= 3 && singleSection ? (
                <>
                  <RankTrend items={ordered} label={summary} />
                  <p className="mt-1 text-[10.5px] tabular-nums text-text-quaternary">
                    {summary}
                  </p>
                </>
              ) : (
                <ul className="mt-1.5 space-y-1">
                  {ordered.map((ranking) => {
                    const section = listSectionKey(slug, ranking.section);
                    return (
                      <li
                        key={`${slug}-${ranking.edition}-${ranking.section ?? ""}-${ranking.rank}`}
                        className="grid grid-cols-[4.25rem_minmax(0,1fr)_auto] items-baseline gap-2 text-[12.5px]"
                      >
                        <Link
                          href={`/lists/${slug}?edition=${encodeURIComponent(ranking.edition)}`}
                          prefetch={false}
                          className="truncate rounded-sm text-[11px] tabular-nums text-text-quaternary transition-colors duration-150 outline-none hover:text-brand focus-visible:ring-2 focus-visible:ring-brand-ring active:text-brand"
                        >
                          {ranking.edition}
                        </Link>

                        <span className="text-text-secondary">
                          {fill(t.movie.rank, { n: ranking.rank })}
                          {ranking.tied && (
                            <>
                              {" "}
                              <span className="text-[11px] text-text-quaternary">
                                {t.movie.tied}
                              </span>
                            </>
                          )}
                          {section && (
                            <>
                              {" "}
                              <span className="text-[11px] text-text-quaternary">
                                {SECTIONS[section]?.[locale] ?? section}
                              </span>
                            </>
                          )}
                        </span>

                        <span className="text-[11px] tabular-nums text-text-quaternary">
                          {ranking.points != null
                            ? `${t.movie.points} ${ranking.points}`
                            : null}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
