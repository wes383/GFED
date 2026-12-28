"use client";

import { CheckIcon, ChevronDownIcon, SearchIcon } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { Popover } from "radix-ui";
import { cn } from "@/lib/utils";

export interface FilterOption {
  value: string;
  label: string;
  subLabel?: string;
}

const popoverContentClass =
  "z-[60] w-[min(18rem,calc(100vw-2rem))] rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-pop outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95";

function triggerClass(active: boolean, className?: string) {
  return cn(
    "flex h-10 items-center gap-1.5 rounded-xl border px-3 text-[12px] transition-colors duration-150 ease-soft outline-none focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-3 sm:h-7 sm:rounded-md sm:px-2.5",
    active
      ? "border-brand/40 bg-brand-soft text-brand"
      : "border-border bg-surface-1 text-text-secondary hover:border-border-strong hover:text-text",
    className,
  );
}

interface MultiProps {
  label: string;
  options: FilterOption[];
  selected: string[];
  onChange: (next: string[]) => void;
  onOpenChange?: (open: boolean) => void;
  searchPlaceholder: string;
  clearLabel: string;
  emptyLabel: string;
  footer?: ReactNode;
  applyLabel?: string;
  applyDisabled?: boolean;
  onApply?: () => void;
  align?: "start" | "end";
  className?: string;
}

export function MultiSelectFilter({
  label,
  options,
  selected,
  onChange,
  onOpenChange,
  searchPlaceholder,
  clearLabel,
  emptyLabel,
  footer,
  applyLabel,
  applyDisabled,
  onApply,
  align = "start",
  className,
}: MultiProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();
  const visible = needle
    ? options.filter(
        (option) =>
          option.label.toLowerCase().includes(needle) ||
          option.value.toLowerCase().includes(needle),
      )
    : options;

  const toggle = (value: string) => {
    onChange(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    );
  };

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
        onOpenChange?.(next);
      }}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          className={triggerClass(selected.length > 0, className)}
        >
          <span className="truncate">{label}</span>
          {selected.length > 0 && (
            <span className="text-[11px] tabular-nums opacity-80">
              {selected.length}
            </span>
          )}
          <ChevronDownIcon aria-hidden className="size-3.5 shrink-0 opacity-70" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align={align}
          sideOffset={6}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            inputRef.current?.focus();
          }}
          className={popoverContentClass}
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
              className="h-10 w-full rounded-sm border border-border bg-surface-1 pr-2 pl-7 text-[16px] text-text placeholder:text-text-quaternary focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand-ring focus-visible:outline-none sm:h-7 sm:text-[12px]"
            />
          </div>

          <ul className="mt-1 max-h-64 overflow-y-auto">
            {visible.map((option) => {
              const checked = selected.includes(option.value);
              return (
                <li key={option.value}>
                  <button
                    type="button"
                    title={
                      option.subLabel
                        ? `${option.label} · ${option.subLabel}`
                        : option.label
                    }
                    onClick={() => toggle(option.value)}
                    aria-pressed={checked}
                    className="flex min-h-10 w-full items-center gap-2 rounded-sm px-1.5 py-2 text-left outline-none hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-brand-ring sm:min-h-0 sm:py-1.5"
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
                    {option.subLabel && (
                      <span className="max-w-[55%] shrink-0 truncate text-[11px] text-text-quaternary">
                        {option.subLabel}
                      </span>
                    )}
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

          <div className="mt-1 space-y-1.5 border-t border-border-subtle pt-1.5">
            {footer && (
              <div className="flex items-center justify-end gap-2">{footer}</div>
            )}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onChange([])}
                disabled={selected.length === 0}
                className="min-h-10 rounded-sm px-1.5 py-1 text-[11.5px] text-text-secondary transition-colors duration-150 outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-2 disabled:pointer-events-none disabled:opacity-40 sm:min-h-0"
              >
                {clearLabel}
              </button>
              {onApply && applyLabel && (
                <button
                  type="button"
                  disabled={applyDisabled}
                  onClick={() => {
                    onApply();
                    setOpen(false);
                  }}
                  className="min-h-10 rounded-md border border-brand-solid bg-brand-solid px-3 text-[12px] font-medium text-on-brand transition-colors duration-150 outline-none hover:border-brand-solid-hover hover:bg-brand-solid-hover focus-visible:ring-2 focus-visible:ring-brand-ring disabled:pointer-events-none disabled:opacity-40 sm:min-h-7"
                >
                  {applyLabel}
                </button>
              )}
            </div>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

interface SingleProps {
  label: string;
  options: FilterOption[];
  selected: string;
  onChange: (value: string) => void;
  allLabel: string;
  searchPlaceholder: string;
  emptyLabel: string;
  align?: "start" | "end";
  className?: string;
}

export function SingleSelectFilter({
  label,
  options,
  selected,
  onChange,
  allLabel,
  searchPlaceholder,
  emptyLabel,
  align = "start",
  className,
}: SingleProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const activeLabel = selected
    ? (options.find((option) => option.value === selected)?.label ?? selected)
    : "";

  const needle = query.trim().toLowerCase();
  const visible = needle
    ? options.filter(
        (option) =>
          option.label.toLowerCase().includes(needle) ||
          option.value.toLowerCase().includes(needle),
      )
    : options;

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          className={triggerClass(Boolean(selected), className)}
        >
          <span className="max-w-32 truncate">{activeLabel || label}</span>
          <ChevronDownIcon aria-hidden className="size-3.5 shrink-0 opacity-70" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align={align}
          sideOffset={6}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            inputRef.current?.focus();
          }}
          className={popoverContentClass}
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
              className="h-10 w-full rounded-sm border border-border bg-surface-1 pr-2 pl-7 text-[16px] text-text placeholder:text-text-quaternary focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand-ring focus-visible:outline-none sm:h-7 sm:text-[12px]"
            />
          </div>

          <ul className="mt-1 max-h-64 overflow-y-auto">
            <li>
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                  setQuery("");
                }}
                aria-pressed={!selected}
                className={cn(
                  "flex min-h-10 w-full items-center rounded-sm px-1.5 py-2 text-left text-[12px] outline-none hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-brand-ring sm:min-h-0 sm:py-1.5",
                  !selected
                    ? "font-medium text-text"
                    : "text-text-secondary",
                )}
              >
                {allLabel}
              </button>
            </li>
            {visible.map((option) => {
              const checked = selected === option.value;
              return (
                <li key={option.value}>
                  <button
                    type="button"
                    title={option.label}
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                      setQuery("");
                    }}
                    aria-pressed={checked}
                    className={cn(
                      "flex min-h-10 w-full items-center justify-between gap-2 rounded-sm px-1.5 py-2 text-left text-[12px] outline-none hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-brand-ring sm:min-h-0 sm:py-1.5",
                      checked
                        ? "font-medium text-text"
                        : "text-text-secondary",
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {checked && <CheckIcon className="size-3 text-brand" />}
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
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
