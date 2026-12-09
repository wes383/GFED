import { Skeleton } from "@/components/ui/skeleton";

function Heading({ aside = false }: { aside?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border-subtle pb-2.5">
      <Skeleton className="h-4 w-20" />
      {aside && <Skeleton className="h-3 w-14" />}
    </div>
  );
}

export default function Loading() {
  return (
    <>
      <div
        data-hero-backdrop
        className="relative -mt-14 h-[calc(clamp(220px,34vw,520px)_+_3.5rem)] overflow-hidden bg-surface-2 lg:h-[calc(60vh_+_3.5rem)]"
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_55%,var(--bg))]" />
      </div>

      <article
        aria-busy="true"
        className="shell relative z-10 -mt-14 py-8 sm:-mt-20 sm:py-12"
      >
        <div className="grid gap-8 sm:grid-cols-[176px_minmax(0,1fr)] sm:gap-10 lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-14">
          <div className="sm:sticky sm:top-8 sm:self-start">
            <Skeleton className="aspect-[2/3] w-36 rounded-md sm:w-full" />

            <div className="mt-3 hidden flex-wrap items-center gap-x-3.5 gap-y-1 sm:flex">
              {[0, 1, 2, 3].map((index) => (
                <Skeleton key={index} className="h-3 w-12" />
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <Skeleton className="h-8 w-3/5 sm:h-9" />
              <Skeleton className="h-3.5 w-10" />
            </div>

            <Skeleton className="mt-1.5 h-3.5 w-1/3" />
            <Skeleton className="mt-3.5 h-3 w-2/5" />

            <div className="mt-3.5 grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5">
              {[0, 1, 2].map((index) => (
                <div key={index} className="contents">
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-2/3" />
                </div>
              ))}
            </div>

            <Skeleton className="mt-6 h-3.5 w-1/2" />

            <div className="mt-6 max-w-[62ch] space-y-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-4/5" />
            </div>
          </div>
        </div>

        <div className="mt-10 space-y-10">
          <section>
            <Heading aside />

            <div className="mt-4 flex flex-wrap items-center gap-x-12 gap-y-6">
              <div className="flex items-baseline gap-3">
                <Skeleton className="h-11 w-24" />
                <Skeleton className="h-3.5 w-10" />
                <Skeleton className="size-7 rounded-xs" />
              </div>

              <div className="grid gap-2.5">
                {[0, 1, 2].map((index) => (
                  <div
                    key={index}
                    className="grid grid-cols-[5.5rem_2.5rem_7rem] items-center gap-3"
                  >
                    <Skeleton className="h-3.5 w-full" />
                    <Skeleton className="h-3.5 w-full" />
                    <Skeleton className="h-1 w-full rounded-full" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section>
            <Heading />

            <div className="mt-4 grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <div key={index}>
                  <Skeleton className="h-2.5 w-16" />
                  <Skeleton className="mt-1 h-3.5 w-3/4" />
                </div>
              ))}
            </div>
          </section>

          <section>
            <Heading />

            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-5">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <div key={index} className="flex items-center gap-2">
                  <Skeleton className="size-7 rounded-sm" />
                  <div>
                    <Skeleton className="h-5 w-12" />
                    <Skeleton className="mt-1 h-2.5 w-16" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {[0, 1].map((panel) => (
            <section key={panel}>
              <Heading aside />

              <div className="mt-4 grid gap-x-10 sm:grid-cols-2">
                {[0, 1, 2, 3].map((index) => (
                  <div key={index} className="py-3.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <Skeleton className="h-3.5 w-32" />
                      <Skeleton className="h-3 w-6" />
                    </div>
                    <div className="mt-1.5 space-y-1">
                      <Skeleton className="h-3 w-4/5" />
                      <Skeleton className="h-3 w-3/5" />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}

          <section>
            <Heading />

            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <div key={index}>
                  <Skeleton className="aspect-[2/3] w-full rounded-md" />
                  <Skeleton className="mt-2 h-3.5 w-3/4" />
                  <Skeleton className="mt-0.5 h-3 w-1/3" />
                </div>
              ))}
            </div>
          </section>
        </div>

        <Skeleton className="mt-10 h-3 w-20" />
      </article>
    </>
  );
}
