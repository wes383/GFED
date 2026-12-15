import Link from "next/link";
import { fill } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { LISTS } from "@/lib/lists";
import SectionHeading from "./SectionHeading";

/** A spread across the poll-style lists, annual lists and single editions. */
const FEATURED = [
  "sight-and-sound-critics",
  "tspdt-1000",
  "cahiers-top10",
  "kinema-junpo-best-ten",
  "sight-and-sound-annual",
  "afi-100",
];

export default async function FeaturedLists() {
  const { locale, t } = await getI18n();
  const lists = FEATURED.flatMap((slug) => {
    const list = LISTS.find((item) => item.slug === slug);
    return list ? [list] : [];
  });

  return (
    <section>
      <SectionHeading
        action={
          <Link
            href="/lists"
            prefetch={false}
            className="rounded-sm transition-colors duration-150 outline-none hover:text-brand focus-visible:ring-2 focus-visible:ring-brand-ring"
          >
            {t.common.viewAll}
          </Link>
        }
      >
        {t.home.listsTitle}
      </SectionHeading>
      <p className="mt-3 text-[11.5px] text-text-tertiary">
        {t.home.listsSubtitle}
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lists.map((list) => {
          const [startYear] = list.yearRange.split(/\s*[–-]\s*/);
          const span = list.yearRange.includes("–")
            ? fill(t.lists.since, { year: startYear })
            : startYear;
          const meta = list.annual
            ? span
            : `${fill(
                list.editions === 1
                  ? t.lists.editionsOne
                  : t.lists.editions,
                { n: list.editions },
              )} · ${span}`;

          return (
            <Link
              key={list.slug}
              href={`/lists/${list.slug}`}
              prefetch={false}
              className="group flex flex-col rounded-md border border-border-subtle bg-surface-1 p-4 outline-none transition-colors duration-150 ease-soft hover:border-border-strong hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-brand-ring"
            >
              <span className="text-[13px] font-medium text-text transition-colors duration-150 group-hover:text-brand">
                {list.title[locale]}
              </span>
              <span className="mt-0.5 text-[11px] text-text-quaternary">
                {list.publisher}
              </span>
              <p className="mt-2 line-clamp-2 flex-1 text-[12px] leading-relaxed text-text-tertiary">
                {list.description[locale]}
              </p>
              <span className="mt-3 text-[11px] tabular-nums text-text-tertiary">
                {meta}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
