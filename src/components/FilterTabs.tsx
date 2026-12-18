"use client";

import { useRouter } from "next/navigation";
import { useOptimistic } from "react";
import { usePendingNav } from "@/components/PendingNav";
import { cn } from "@/lib/utils";

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

interface Props {
  basePath: string;
  /** Query parameter driven by the selection; omitted for the all value. */
  param: string;
  options: FilterOption[];
  selected: string;
  allValue?: string;
  label: string;
}

/** Toggleable filter buttons that write the selection to the URL. */
export default function FilterTabs({
  basePath,
  param,
  options,
  selected,
  allValue = "all",
  label,
}: Props) {
  const router = useRouter();
  const { run } = usePendingNav();
  // Highlighting the clicked button should not wait for the server round trip.
  const [picked, setPicked] = useOptimistic<string, string>(
    selected,
    (_state, next) => next,
  );

  const apply = (next: string) => {
    if (next === picked) return;

    const search = new URLSearchParams();
    if (next !== allValue) search.set(param, next);
    const query = search.toString();

    run(() => {
      setPicked(next);
      // Filter buttons replace history instead of stacking entries.
      router.replace(query ? `${basePath}?${query}` : basePath, {
        scroll: false,
      });
    });
  };

  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-1.5"
    >
      {options.map((option) => {
        const active = option.value === picked;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => apply(active ? allValue : option.value)}
            className={cn(
              "flex h-10 items-center gap-1.5 rounded-xl border px-3 text-[12px] transition-colors duration-150 ease-soft outline-none focus-visible:ring-2 focus-visible:ring-text-quaternary active:bg-surface-3 sm:h-7 sm:rounded-md sm:px-2.5",
              active
                ? "border-border-strong bg-surface-3 font-medium text-text"
                : "border-border bg-surface-1 text-text-secondary hover:border-border-strong hover:bg-surface-2 hover:text-text",
            )}
          >
            {option.label}
            {option.count !== undefined && (
              <span className="text-[11px] tabular-nums opacity-60">
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}