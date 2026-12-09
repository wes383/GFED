import { cn } from "@/lib/utils";

function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("animate-pulse rounded-[3px] bg-surface-2", className)} />
  );
}

export { Skeleton };
