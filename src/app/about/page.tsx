import type { Metadata } from "next";
import Image from "next/image";
import { getI18n } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.nav.about };
}

const body = "text-[13px] leading-[1.75] text-text-secondary";

export default async function AboutPage() {
  const { t } = await getI18n();
  const a = t.about;

  return (
    <div className="shell py-10 sm:py-14">
      <header className="max-w-2xl">
        <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
          {t.nav.about}
        </h1>
      </header>

      <section className="mt-10 max-w-2xl">
        <div className="grid gap-2">
          {a.dataNote.map((line) => (
            <p key={line} className={body}>
              {line}
            </p>
          ))}
        </div>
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
