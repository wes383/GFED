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
    <span className={cn("relative inline-flex", className)}>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full appearance-none rounded-md border border-border bg-surface-1 py-1 pr-7 pl-2.5 text-[16px] text-text outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand-ring active:border-border-strong sm:text-[13px]"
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
