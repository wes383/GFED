import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="shell py-10 sm:py-12" aria-busy="true">
      <div className="pb-6">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-3 h-7 w-64 max-w-full" />
        <Skeleton className="mt-3 h-3.5 w-full max-w-xl" />
      </div>

      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 12 }).map((_, index) => (
          <div key={index}>
            <Skeleton className="aspect-[2/3] w-full rounded-md" />
            <Skeleton className="mt-2 h-3 w-4/5" />
            <Skeleton className="mt-1.5 h-2.5 w-1/2" />
          </div>
        ))}
      </div>

      <Skeleton className="mt-10 h-3 w-20" />
    </div>
  );
}
