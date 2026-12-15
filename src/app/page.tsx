import { ShuffleIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import AwardsOverview from "@/components/AwardsOverview";
import FeaturedLists from "@/components/FeaturedLists";
import PopularMovies, {
  PopularMoviesSkeleton,
} from "@/components/PopularMovies";
import TopRatedWeek, {
  TopRatedWeekSkeleton,
} from "@/components/TopRatedWeek";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { LISTS } from "@/lib/lists";
import { RATING_SOURCES } from "@/lib/ratings";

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
  const [{ random }, { locale, t }] = await Promise.all([
    searchParams,
    getI18n(),
  ]);
  const randomFailed = random === "failed";

  const years = LISTS.flatMap((list) => list.yearRange.match(/\d{4}/g) ?? []).map(
    Number,
  );
  const metrics = [
    { label: t.home.metricLists, value: formatNumber(LISTS.length, locale) },
    {
      label: t.home.metricPublishers,
      value: formatNumber(
        new Set(LISTS.map((list) => list.publisher)).size,
        locale,
      ),
    },
    {
      label: t.home.metricSources,
      value: formatNumber(RATING_SOURCES.length, locale),
    },
    {
      label: t.home.metricYears,
      value: `${Math.min(...years)}–${Math.max(...years)}`,
    },
  ];

  return (
    <div className="shell">
      <section className="pt-12 pb-8 sm:pt-20 sm:pb-10">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <h1 className="max-w-[26ch] text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] text-text sm:text-[40px]">
            {t.home.heroTitle}
          </h1>

          {/* Below the subtitle on phones, beside the title from `sm` up. */}
          <div className="order-2 mt-1 w-full sm:order-3">
            <p className="max-w-[46ch] text-[14px] leading-relaxed text-text-secondary">
              {t.home.heroSubtitle}
            </p>
          </div>

          <div className="order-3 flex w-full flex-wrap items-center gap-x-3 gap-y-2 sm:order-2 sm:ml-auto sm:w-auto">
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

        <dl className="mt-10 grid grid-cols-2 gap-x-4 gap-y-5 border-y border-border-subtle py-5 sm:grid-cols-4">
          {metrics.map((metric) => (
            <div key={metric.label}>
              <dt className="text-[11px] text-text-quaternary">
                {metric.label}
              </dt>
              <dd className="mt-1 text-[18px] font-semibold tracking-[-0.01em] tabular-nums text-text">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="space-y-12 pb-4">
        <Suspense fallback={<PopularMoviesSkeleton />}>
          <PopularMovies />
        </Suspense>

        <Suspense fallback={<TopRatedWeekSkeleton />}>
          <TopRatedWeek />
        </Suspense>

        <FeaturedLists />

        <Suspense fallback={null}>
          <AwardsOverview />
        </Suspense>
      </div>
    </div>
  );
}
