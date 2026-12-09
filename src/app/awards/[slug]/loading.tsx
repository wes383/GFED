import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="shell py-10 sm:py-12" aria-busy="true">
      <div className="pb-6">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="mt-3 h-7 w-64 max-w-full" />
        <Skeleton className="mt-5 h-3 w-40" />
      </div>

      <div className="mt-4 space-y-3.5">
        {Array.from({ length: 14 }).map((_, index) => (
          <div key={index} className="flex items-baseline gap-3">
            <Skeleton className="h-3 w-8" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-3 w-2/5" />
              <Skeleton className="h-2.5 w-1/4" />
            </div>
            <Skeleton className="hidden h-2.5 w-40 sm:block" />
          </div>
        ))}
      </div>

      <Skeleton className="mt-10 h-3 w-20" />
    </div>
  );
}
