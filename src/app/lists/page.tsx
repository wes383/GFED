import type { Metadata } from "next";
import FeedbackLink from "@/components/FeedbackLink";
import RowLink from "@/components/RowLink";
import { fill } from "@/lib/format";
import { getI18n, getLocale } from "@/lib/i18n";
import { LISTS } from "@/lib/lists";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  const title = t.lists.title;

  return {
    title,
    description: t.lists.subtitle,
    alternates: { canonical: "/lists" },
    openGraph: {
      title: `${title} · GFED`,
      description: t.lists.subtitle,
      type: "website",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function ListsPage() {
  const { locale, t } = await getI18n();

  return (
    <div className="shell py-10 sm:py-14">
      <header className="max-w-2xl">
        <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
          {t.lists.title}
        </h1>
      </header>

      <ul className="mt-8">
        {LISTS.map((list) => {
          // Only the start year is shown: the end year would go stale as soon
          // as the API gains a new edition.
          const [startYear] = list.yearRange.split(/\s*[–-]\s*/);
          const span = list.yearRange.includes("–")
            ? fill(t.lists.since, { year: startYear })
            : startYear;

          return (
            <RowLink
              key={list.slug}
              href={`/lists/${list.slug}`}
              title={list.title[locale]}
              description={list.description[locale]}
              meta={
                list.annual
                  ? span
                  : `${fill(
                      list.editions === 1
                        ? t.lists.editionsOne
                        : t.lists.editions,
                      { n: list.editions },
                    )} · ${span}`
              }
            />
          );
        })}
      </ul>

      <FeedbackLink
        label={t.common.feedback}
        locale={locale}
        page="/lists"
        subjectType="page"
      />
    </div>
  );
}
