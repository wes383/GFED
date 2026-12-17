import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="shell py-10 sm:py-16" aria-busy="true">
      <article className="mx-auto max-w-[43rem]">
        <header>
          <Skeleton className="h-9 w-4/5 sm:h-10 sm:w-3/5" />
          <Skeleton className="mt-3 h-3 w-24" />
        </header>

        <div className="mt-9 space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
        </div>

        <div className="mt-12 space-y-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>

        <div className="mt-8">
          <div className="flex items-center gap-5 border-b border-border-subtle pb-2.5">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3.5 w-20" />
          </div>

          <div className="mt-4 space-y-2.5">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-md px-3 py-2.5"
              >
                <Skeleton className="mt-0.5 h-3.5 w-6 shrink-0" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-3/5" />
                  <Skeleton className="h-3 w-2/5" />
                </div>
                <Skeleton className="mt-0.5 h-3.5 w-14 shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}
