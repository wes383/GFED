import { ShuffleIcon } from "lucide-react";
import { Suspense } from "react";
import PopularMovies, {
  PopularMoviesSkeleton,
} from "@/components/PopularMovies";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n";

interface Props {
  searchParams: Promise<{ random?: string }>;
}

export default async function HomePage({ searchParams }: Props) {
  const [{ random }, { t }] = await Promise.all([searchParams, getI18n()]);
  const randomFailed = random === "failed";

  return (
    <div className="shell">
      <section className="pt-12 pb-10 sm:pt-20 sm:pb-14">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <h1 className="max-w-[26ch] text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] text-text sm:text-[40px]">
            {t.home.heroTitle}
          </h1>
          <div className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-2">
            {randomFailed && (
              <p className="text-[11.5px] text-danger">{t.home.randomFailed}</p>
            )}
            <Button asChild variant="outline" size="sm">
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
      </section>

      <Suspense fallback={<PopularMoviesSkeleton />}>
        <PopularMovies />
      </Suspense>
    </div>
  );
}
