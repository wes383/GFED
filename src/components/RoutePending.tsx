"use client";

import { useLinkStatus } from "next/link";
import { cn } from "@/lib/utils";

/** Inline navigation pending indicator; must be rendered inside a `Link`. */
export default function RoutePending({ className }: { className?: string }) {
  const { pending } = useLinkStatus();

  return (
    <span
      aria-hidden
      className={cn(
        "size-1 rounded-full bg-current transition-opacity duration-150",
        pending ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
