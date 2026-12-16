import type { Metadata } from "next";
import { getChangelog } from "@/lib/changelog";
import { getI18n } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.changelog.title };
}

const body = "text-[13px] leading-[1.8] text-text-secondary";

export default async function ChangelogPage() {
  const { locale, t } = await getI18n();
  const entries = getChangelog();

  return (
    <div className="shell py-10 sm:py-14">
      <article className="max-w-2xl">
        <header>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
            {t.changelog.title}
          </h1>
          <p className={`mt-3 ${body}`}>{t.changelog.intro}</p>
        </header>

        <ol className="mt-10 grid gap-10 border-l border-border-subtle pl-6">
          {entries.map((entry) => (
            <li key={entry.date} className="relative min-w-0">
              <span
                aria-hidden
                className="absolute top-[7px] -left-[31px] size-2 rounded-full border border-border-strong bg-surface-1"
              />
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <time
                  dateTime={entry.date}
                  className="text-[11.5px] tabular-nums text-text-quaternary"
                >
                  {entry.date}
                </time>
                <span className="rounded-xs border border-border-subtle bg-surface-2 px-1.5 py-0.5 text-[10.5px] text-text-tertiary">
                  {entry.tag[locale]}
                </span>
              </div>
              <h2 className="mt-2 text-[15px] font-medium text-text">
                {entry.title[locale]}
              </h2>
              <ul className={`mt-3 list-disc space-y-2 pl-5 ${body}`}>
                {entry.items[locale].map((item) => (
                  <li key={item} className="pl-0.5">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </article>
    </div>
  );
}
