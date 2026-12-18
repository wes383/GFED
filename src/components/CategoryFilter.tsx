"use client";

import { CheckIcon, ChevronDownIcon, SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useRef, useState } from "react";
import { Popover } from "radix-ui";
import { usePendingNav } from "@/components/PendingNav";
import NativeSelect from "@/components/ui/native-select";
import { cn } from "@/lib/utils";

export interface CategoryOption {
  value: string;
  label: string;
}

interface Props {
  basePath: string;
  year?: string;
  options: CategoryOption[];
  selected: string[];
  label: string;
  searchPlaceholder: string;
  clearLabel: string;
  /** Label for the "no category" option in the native touch picker. */
  allLabel: string;
  emptyLabel: string;
}

export default function CategoryFilter({
  basePath,
  year,
  options,
  selected,
  label,
  searchPlaceholder,
  clearLabel,
  allLabel,
  emptyLabel,
}: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const { run } = usePendingNav();
  // Ticking a box must not wait for the server round trip; the optimistic value
  // reverts to the prop once the navigation lands.
  const [picked, setPicked] = useOptimistic<string[], string[]>(
    selected,
    (_state, next) => next,
  );

  const needle = query.trim().toLowerCase();
  const visible = needle
    ? options.filter(
        (option) =>
          option.label.toLowerCase().includes(needle) ||
          option.value.toLowerCase().includes(needle),
      )
    : options;

  const apply = (next: string[]) => {
    const search = new URLSearchParams();
    if (year) search.set("year", year);
    for (const value of next) search.append("category", value);
    const query = search.toString();

    run(() => {
      setPicked(next);
      // Filter toggles replace history instead of stacking entries.
      router.replace(query ? `${basePath}?${query}` : basePath, {
        scroll: false,
      });
    });
  };

  const toggle = (value: string) => {
    apply(
      picked.includes(value)
        ? picked.filter((item) => item !== value)
        : [...picked, value],
    );
  };

  const active = picked.length > 0;

  return (
    <>
      <span className="hidden [@media(pointer:coarse)]:inline-flex">
        <NativeSelect
          value={picked.length === 1 ? picked[0] : "all"}
          onChange={(next) => apply(next === "all" ? [] : [next])}
          options={[{ value: "all", label: allLabel }, ...options]}
          label={label}
          className="w-[12rem]"
        />
      </span>
      <span className="inline-flex [@media(pointer:coarse)]:hidden">
        <Popover.Root>
        <Popover.Trigger asChild>
          <button
            type="button"
            className={cn(
              "flex h-10 items-center gap-1.5 rounded-md border px-3 text-[12px] transition-colors duration-150 ease-soft outline-none focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-3 sm:h-7 sm:px-2.5",
              active
                ? "border-brand/40 bg-brand-soft text-brand"
                : "border-border bg-surface-1 text-text-secondary hover:border-border-strong hover:text-text",
            )}
          >
            {label}
            {active && (
              <span className="text-[11px] tabular-nums">{picked.length}</span>
            )}
            <ChevronDownIcon aria-hidden className="size-3.5 opacity-70" />
          </button>
        </Popover.Trigger>

        <Popover.Portal>
          <Popover.Content
            align="end"
            sideOffset={6}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              inputRef.current?.focus();
            }}
            className="z-50 w-[min(18rem,calc(100vw-2rem))] rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-pop data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
          >
            <div className="relative">
              <SearchIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-text-quaternary"
              />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                className="h-10 w-full rounded-sm border border-border bg-surface-1 pr-2 pl-7 text-[12px] text-text placeholder:text-text-quaternary focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand-ring focus-visible:outline-none sm:h-7"
              />
            </div>

            <ul className="mt-1 max-h-64 overflow-y-auto">
              {visible.map((option) => {
                const checked = picked.includes(option.value);

                return (
                  <li key={option.value}>
                    <button
                      type="button"
                      onClick={() => toggle(option.value)}
                      aria-pressed={checked}
                      className="flex min-h-10 w-full items-center gap-2 rounded-sm px-1.5 py-2 text-left outline-none hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-3 sm:min-h-0 sm:py-1.5"
                    >
                      <span
                        className={cn(
                          "grid size-3.5 shrink-0 place-items-center rounded-[3px] border",
                          checked
                            ? "border-brand-solid bg-brand-solid text-on-brand"
                            : "border-border-strong",
                        )}
                      >
                        {checked && <CheckIcon className="size-2.5" />}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[12px] text-text-secondary">
                        {option.label}
                      </span>
                    </button>
                  </li>
                );
              })}

              {visible.length === 0 && (
                <li className="px-1.5 py-3 text-center text-[12px] text-text-quaternary">
                  {emptyLabel}
                </li>
              )}
            </ul>

            <div className="mt-1 flex items-center justify-between border-t border-border-subtle pt-1.5">
              <button
                type="button"
                onClick={() => apply([])}
                disabled={!active}
                className="min-h-10 rounded-sm px-1.5 py-1 text-[11.5px] text-text-secondary transition-colors duration-150 outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-2 active:text-text disabled:pointer-events-none disabled:opacity-40 sm:min-h-0"
              >
                {clearLabel}
              </button>
              <span className="pr-1 text-[11px] tabular-nums text-text-quaternary">
                {picked.length || ""}
              </span>
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      </span>
    </>
  );
}
