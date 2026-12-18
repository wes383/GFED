"use client";

import { useRouter } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePendingNav } from "@/components/PendingNav";

interface Props {
  /** Target URL, or `null` when there is no neighbouring year. */
  href: string | null;
  label: string;
  direction: "prev" | "next";
}

/** Steps to the neighbouring year of an annual list. */
export default function YearStep({ href, label, direction }: Props) {
  const router = useRouter();
  const { run } = usePendingNav();
  const Icon = direction === "prev" ? ChevronLeftIcon : ChevronRightIcon;

  return (
    <Button
      variant="outline"
      size="icon-sm"
      aria-label={label}
      disabled={!href}
      className="size-10 sm:size-7"
      onClick={() => {
        if (href) run(() => router.push(href, { scroll: false }));
      }}
    >
      <Icon />
    </Button>
  );
}
