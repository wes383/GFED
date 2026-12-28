import { Skeleton } from "@/components/ui/skeleton";

/** Shown while the first filter result page streams in. */
export default function Loading() {
  return (
    <div className="shell py-10 sm:py-12" aria-busy="true">
      <Skeleton className="h-8 w-32" />
      <Skeleton className="mt-3 h-3.5 w-64 max-w-full" />
      <Skeleton className="mt-6 h-48 w-full rounded-xl" />
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 12 }, (_, index) => (
          <div key={index}>
            <Skeleton className="aspect-[2/3] w-full rounded-md" />
            <Skeleton className="mt-2 h-4 w-4/5" />
            <Skeleton className="mt-1.5 h-3 w-3/5" />
          </div>
        ))}
      </div>
    </div>
  );
}
