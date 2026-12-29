"use client";

import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Option {
  value: string;
  label: string;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  label: string;
  className?: string;
}

/**
 * Native picker for touch devices. The custom listbox fights with touch
 * scrolling on phones, so small screens get the platform menu instead.
 */
export default function NativeSelect({
  value,
  onChange,
  options,
  label,
  className,
}: Props) {
  return (
    <span className={cn("relative inline-flex max-w-full", className)}>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full min-w-0 appearance-none rounded-md border border-border bg-surface-1 py-1 pr-7 pl-2.5 text-[16px] text-text outline-none active:border-border-strong sm:text-[13px] [@media(hover:hover)]:focus-visible:border-brand [@media(hover:hover)]:focus-visible:ring-2 [@media(hover:hover)]:focus-visible:ring-brand-ring"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-text-quaternary"
      />
    </span>
  );
}
