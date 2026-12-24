import type { Metadata } from "next";
import RowLink from "@/components/RowLink";
import {
  CHRISTMAS_TOPIC_PUBLISHED_AT,
  getChristmasCopy,
} from "@/lib/christmasQuiz";
import { DIRECTOR_DEBUTS_PUBLISHED_AT } from "@/lib/debutsArticle";
import { formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  const title = t.topics.title;
  const description = t.site.description;

  return {
    title,
    description,
    alternates: { canonical: "/topics" },
    openGraph: {
      title: `${title} · GFED`,
      description,
      type: "website",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function TopicsPage() {
  const { locale, t } = await getI18n();
  const christmas = getChristmasCopy(locale);

  return (
    <div className="shell py-10 sm:py-14">
      <header className="max-w-2xl">
        <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
          {t.topics.title}
        </h1>
      </header>

      <ul className="mt-8">
        <RowLink
          href="/topics/christmas-movies"
          title={christmas.topic.title}
          description={christmas.topic.excerpt}
          meta={formatDate(CHRISTMAS_TOPIC_PUBLISHED_AT, locale)}
        />
        <RowLink
          href="/topics/director-debuts"
          title={t.topics.directorDebutsTitle}
          description={t.topics.directorDebutsExcerpt}
          meta={formatDate(DIRECTOR_DEBUTS_PUBLISHED_AT, locale)}
        />
      </ul>
    </div>
  );
}
