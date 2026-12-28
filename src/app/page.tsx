import {
  ArrowUpRightIcon,
  LayersIcon,
  ListIcon,
  ShuffleIcon,
  SlidersHorizontalIcon,
  TrophyIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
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

  const randomAction = (
    <>
      {randomFailed && (
        <p className="text-[11.5px] text-danger">{t.home.randomFailed}</p>
      )}
      <Button
        asChild
        variant="outline"
        size="sm"
        className="h-10 px-3 sm:h-7 sm:px-2.5"
      >
        <a href="/api/random">
          <ShuffleIcon />
          {t.home.random}
        </a>
      </Button>
    </>
  );

  return (
    <div className="shell">
      <section className="pt-12 pb-10 sm:pt-20 sm:pb-14">
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <h1 className="max-w-[26ch] text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] text-text sm:text-[40px]">
            {t.home.heroTitle}
          </h1>

          <div className="hidden flex-wrap items-center gap-x-3 gap-y-2 sm:flex">
            {randomAction}
          </div>
        </div>

        <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-text-secondary">
          {t.home.heroSubtitle}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 sm:hidden">
          {randomAction}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Link
            href="/awards"
            prefetch={false}
            className="group relative flex items-center gap-3 rounded-lg border border-border-subtle bg-surface-1 p-4 outline-none transition-colors duration-150 ease-soft hover:border-border-strong hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-3"
          >
            <TrophyIcon className="size-4 shrink-0 text-brand" />
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-medium text-text transition-colors duration-150 group-hover:text-brand">
                {t.nav.awards}
              </span>
            </span>
            <ArrowUpRightIcon
              aria-hidden
              className="size-4 shrink-0 text-text-quaternary opacity-60 transition-opacity duration-150 sm:opacity-0 sm:group-hover:opacity-100"
            />
          </Link>

          <Link
            href="/lists"
            prefetch={false}
            className="group relative flex items-center gap-3 rounded-lg border border-border-subtle bg-surface-1 p-4 outline-none transition-colors duration-150 ease-soft hover:border-border-strong hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-3"
          >
            <ListIcon className="size-4 shrink-0 text-brand" />
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-medium text-text transition-colors duration-150 group-hover:text-brand">
                {t.nav.lists}
              </span>
            </span>
            <ArrowUpRightIcon
              aria-hidden
              className="size-4 shrink-0 text-text-quaternary opacity-60 transition-opacity duration-150 sm:opacity-0 sm:group-hover:opacity-100"
            />
          </Link>

          <Link
            href="/movies"
            prefetch={false}
            className="group relative flex items-center gap-3 rounded-lg border border-border-subtle bg-surface-1 p-4 outline-none transition-colors duration-150 ease-soft hover:border-border-strong hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-3"
          >
            <SlidersHorizontalIcon className="size-4 shrink-0 text-brand" />
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-medium text-text transition-colors duration-150 group-hover:text-brand">
                {t.nav.movies}
              </span>
            </span>
            <ArrowUpRightIcon
              aria-hidden
              className="size-4 shrink-0 text-text-quaternary opacity-60 transition-opacity duration-150 sm:opacity-0 sm:group-hover:opacity-100"
            />
          </Link>

          <Link
            href="/topics"
            prefetch={false}
            className="group relative flex items-center gap-3 rounded-lg border border-border-subtle bg-surface-1 p-4 outline-none transition-colors duration-150 ease-soft hover:border-border-strong hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-3"
          >
            <LayersIcon className="size-4 shrink-0 text-brand" />
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-medium text-text transition-colors duration-150 group-hover:text-brand">
                {t.nav.topics}
              </span>
            </span>
            <ArrowUpRightIcon
              aria-hidden
              className="size-4 shrink-0 text-text-quaternary opacity-60 transition-opacity duration-150 sm:opacity-0 sm:group-hover:opacity-100"
            />
          </Link>
        </div>
      </section>

      <Suspense fallback={<PopularMoviesSkeleton />}>
        <PopularMovies />
      </Suspense>
    </div>
  );
}
