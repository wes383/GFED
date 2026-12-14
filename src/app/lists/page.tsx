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
        {LISTS.map((list) => (
          <RowLink
            key={list.slug}
            href={`/lists/${list.slug}`}
            title={list.title[locale]}
            description={list.description[locale]}
            meta={
              list.annual
                ? list.yearRange
                : `${fill(
                    list.editions === 1
                      ? t.lists.editionsOne
                      : t.lists.editions,
                    { n: list.editions },
                  )} · ${list.yearRange}`
            }
          />
        ))}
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
