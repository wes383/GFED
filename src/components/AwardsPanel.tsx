import Link from "next/link";
import type { Award } from "@/lib/awards";
import { categoryName } from "@/lib/awardCategories";
import { getAwardBodyMeta } from "@/lib/awardBodies";
import { fill } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/prefs";
import SectionHeading from "./SectionHeading";

interface Props {
  awards: Award[];
  locale: Locale;
  t: Dictionary;
}

export default function AwardsPanel({ awards, locale, t }: Props) {
  const groups = new Map<string, Award[]>();
  for (const award of awards) {
    const items = groups.get(award.body_name) ?? [];
    items.push(award);
    groups.set(award.body_name, items);
  }

  return (
    <section>
      <SectionHeading
        aside={fill(
          awards.length === 1 ? t.movie.awardsCountOne : t.movie.awardsCount,
          { n: awards.length },
        )}
      >
        {t.movie.awards}
      </SectionHeading>

      <div className="mt-4 grid gap-x-10 sm:grid-cols-2">
        {[...groups].map(([body, items]) => (
          <div key={body} className="py-3.5">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="min-w-0 text-ui font-medium">
                <Link
                  href={`/awards/${items[0].body}`}
                  prefetch={false}
                  className="block truncate rounded-sm text-text transition-colors duration-150 outline-none hover:text-brand focus-visible:ring-2 focus-visible:ring-brand-ring active:text-brand"
                >
                  {getAwardBodyMeta(items[0].body)?.name[locale] ?? body}
                </Link>
              </h3>
              <span className="text-[11px] tabular-nums text-text-quaternary">
                {items.length}
              </span>
            </div>

            <ul className="mt-1.5 space-y-1">
              {items.map((award, index) => (
                <li
                  key={`${award.body}-${award.year}-${index}`}
                  className="text-[12.5px] leading-snug"
                >
                  <span className="text-text-secondary">
                    {award.category
                      ? categoryName(award.category, locale)
                      : "—"}
                    {award.recipient && (
                      <span className="text-text-quaternary">
                        {" · "}
                        {award.recipient}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
