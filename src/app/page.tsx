import { ListIcon, ShuffleIcon, TrophyIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import HomeSearch from "@/components/HomeSearch";
import PopularMovies, {
  PopularMoviesSkeleton,
} from "@/components/PopularMovies";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n";

interface Props {
  searchParams: Promise<{ random?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const title = `GFED · ${t.home.heroTitle}`;

  return {
    title: { absolute: title },
    description: t.home.heroSubtitle,
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description: t.home.heroSubtitle,
      type: "website",
      locale: locale === "zh" ? "zh_CN" : "en_US",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function HomePage({ searchParams }: Props) {
  const [{ random }, { t }] = await Promise.all([searchParams, getI18n()]);
  const randomFailed = random === "failed";

  return (
    <div className="shell">
      <section className="pt-12 pb-10 sm:pt-20 sm:pb-14">
        <div className="flex flex-wrap items-start justify-between gap-x-5 gap-y-3">
          <h1 className="max-w-[26ch] text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] text-text sm:text-[40px]">
            {t.home.heroTitle}
          </h1>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {randomFailed && (
              <p className="text-[11.5px] text-danger">{t.home.randomFailed}</p>
            )}
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 px-3 sm:h-7 sm:px-2.5"
            >
              <a href="/api/random">
                <ShuffleIcon />
                {t.home.random}
              </a>
            </Button>
          </div>
        </div>

        <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-text-secondary">
          {t.home.heroSubtitle}
        </p>

        <div className="mt-5">
          <HomeSearch
            placeholder={t.search.placeholder}
            label={t.nav.search}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm" className="h-9 px-3">
            <Link href="/awards" prefetch={false}>
              <TrophyIcon />
              {t.nav.awards}
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="h-9 px-3">
            <Link href="/lists" prefetch={false}>
              <ListIcon />
              {t.nav.lists}
            </Link>
          </Button>
        </div>
      </section>

      <Suspense fallback={<PopularMoviesSkeleton />}>
        <PopularMovies />
      </Suspense>
    </div>
  );
}
