import type { Metadata } from "next";
import Link from "next/link";
import { DebutRankingTabs } from "@/components/DebutRanking";
import { getDebutArticle } from "@/lib/debutsArticle";
import { fill, formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n";

const PUBLISHED_AT = "2026-12-17";
const DATA_COLLECTED_AT = "2026-12-17";

const BODY = "mt-4 text-[14.5px] leading-[1.95] text-text-secondary sm:text-[15px]";
const LEDE =
  "text-[15.5px] leading-[1.85] text-text-secondary sm:text-[16.5px]";
const INLINE_TOKEN = /(\[\^\d+\]|\[[^\]]+\]\([^)]+\))/g;

function ArticleText({ text }: { text: string }) {
  return (
    <>
      {text.split(INLINE_TOKEN).map((part, index) => {
        const footnote = part.match(/^\[\^(\d+)\]$/);
        if (footnote) {
          const n = footnote[1];
          return (
            <sup key={index} className="mx-0.5 text-[10px] leading-none tabular-nums">
              <a
                id={`debut-note-ref-${n}`}
                href={`#debut-note-${n}`}
                className="rounded-[2px] text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-ring"
              >
                [{n}]
              </a>
            </sup>
          );
        }
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          return (
            <Link
              key={index}
              href={link[2]}
              target="_blank"
              rel="noopener noreferrer"
              prefetch={false}
              className="rounded-[2px] text-inherit underline underline-offset-2 outline-none transition-colors duration-150 hover:text-brand focus-visible:ring-2 focus-visible:ring-brand-ring"
            >
              {link[1]}
            </Link>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const title = t.topics.directorDebutsTitle;
  const description = t.topics.directorDebutsDescription;

  return {
    title,
    description,
    alternates: { canonical: "/topics/director-debuts" },
    openGraph: {
      title: `${title} · GFED`,
      description,
      type: "article",
      locale: locale === "zh" ? "zh_CN" : "en_US",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function DirectorDebutsPage() {
  const { locale, t } = await getI18n();
  const article = getDebutArticle(locale);

  return (
    <div className="shell py-10 sm:py-16">
      <article className="mx-auto max-w-[43rem]">
        <header>
          <h1 className="font-title text-[28px] leading-[1.18] font-semibold tracking-[-0.025em] text-text sm:text-[36px]">
            {t.topics.directorDebutsTitle}
          </h1>
          <p className="mt-3 text-[12px] leading-relaxed tabular-nums text-text-quaternary">
            {formatDate(PUBLISHED_AT, locale)}
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-text-tertiary">
            {fill(t.topics.dataCollected, {
              date: formatDate(DATA_COLLECTED_AT, locale),
            })}
          </p>
        </header>

        <div className="mt-9">
          {article.blocks.map((block, index) => {
            switch (block.type) {
              case "lede":
                return (
                  <p
                    key={index}
                    className={`${LEDE} ${index === 0 ? "" : "mt-4"}`}
                  >
                    <ArticleText text={block.text} />
                  </p>
                );
              case "p":
                return (
                  <p key={index} className={BODY}>
                    <ArticleText text={block.text} />
                  </p>
                );
              case "h2":
                return (
                  <h2
                    key={index}
                    className={`${index === 0 ? "" : "mt-12"} font-title text-[21px] leading-snug font-semibold tracking-[-0.02em] text-text sm:text-[24px]`}
                  >
                    {block.text}
                  </h2>
                );
              case "h3":
                return (
                  <div key={index} className="mt-8">
                    <h3 className="font-title text-[17px] leading-snug font-semibold tracking-[-0.01em] text-text sm:text-[18px]">
                      {block.text}
                    </h3>
                    {block.subtitle && (
                      <p className="mt-1 text-[12px] leading-relaxed text-text-tertiary">
                        {block.subtitle}
                      </p>
                    )}
                  </div>
                );
              case "rankingTabs":
                return (
                  <DebutRankingTabs
                    key={index}
                    ids={block.ids}
                    t={t}
                    locale={locale}
                  />
                );
            }
          })}
        </div>

        {article.footnotes.length > 0 && (
          <footer className="mt-12 border-t border-border-subtle pt-4">
            <ol className="space-y-2.5 text-[12px] leading-relaxed text-text-tertiary">
              {article.footnotes.map((note, index) => {
                const n = index + 1;
                return (
                  <li key={n} id={`debut-note-${n}`} className="scroll-mt-24">
                    <span className="mr-1.5 tabular-nums text-text-quaternary">
                      [{n}]
                    </span>
                    {note}
                    <a
                      href={`#debut-note-ref-${n}`}
                      aria-label={t.topics.footnoteBack}
                      className="ml-1.5 inline-block rounded-[2px] text-text-quaternary outline-none transition-colors duration-150 hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring"
                    >
                      ↩
                    </a>
                  </li>
                );
              })}
            </ol>
          </footer>
        )}

        <p className="mt-8 text-[11px] leading-relaxed text-text-quaternary">
          Information courtesy of{" "}
          <a
            href="https://www.imdb.com"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-[2px] underline underline-offset-2 outline-none transition-colors duration-150 hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring"
          >
            IMDb
          </a>
          . Used with permission.
        </p>
      </article>
    </div>
  );
}
