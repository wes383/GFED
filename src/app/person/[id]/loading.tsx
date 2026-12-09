import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="shell py-10 sm:py-14" aria-busy="true">
      <div className="grid gap-8 sm:grid-cols-[176px_minmax(0,1fr)] sm:gap-10 lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-14">
        <div>
          <Skeleton className="aspect-[2/3] w-36 rounded-md sm:w-full" />
          <Skeleton className="mt-3 hidden h-3 w-12 sm:block" />
        </div>

        <div className="min-w-0">
          <Skeleton className="h-8 w-1/2 sm:h-9" />
          <Skeleton className="mt-2 h-3.5 w-1/3" />

          <div className="mt-4 grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 gap-y-2">
            {[0, 1, 2].map((index) => (
              <div key={index} className="contents">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-2/3" />
              </div>
            ))}
          </div>

          <Skeleton className="mt-8 h-3 w-16" />
          <div className="mt-3 max-w-[62ch] space-y-2">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
          </div>
        </div>
      </div>

      <div className="mt-10 space-y-10">
        {[0, 1].map((section) => (
          <section key={section}>
            <div className="flex items-center justify-between gap-4 border-b border-border-subtle pb-2.5">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-3 w-14" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <div key={index}>
                  <Skeleton className="aspect-[2/3] w-full rounded-md" />
                  <Skeleton className="mt-2 h-3.5 w-4/5" />
                  <Skeleton className="mt-0.5 h-3 w-1/2" />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
