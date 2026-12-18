"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  placeholder: string;
  label: string;
  cancelLabel: string;
}

export default function HeaderSearch({
  placeholder,
  label,
  cancelLabel,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    setValue("");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = value.trim();
    if (!query) {
      close();
      return;
    }
    router.push(`/search?q=${encodeURIComponent(query)}`);
    close();
  };

  return (
    <div data-header-search data-tone-region="search" className="relative flex items-center">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        title={label}
        aria-hidden={open || undefined}
        tabIndex={open ? -1 : undefined}
        onClick={() => setOpen(true)}
        className={`size-10 rounded-xl sm:size-7 sm:rounded-md ${open ? "hidden sm:inline-flex sm:invisible" : ""}`}
      >
        <SearchIcon className="size-3.5" />
      </Button>

      {open && (
        <form
          role="search"
          onSubmit={submit}
          onBlur={(event) => {
            const next = event.relatedTarget as Node | null;
            if (!next || !event.currentTarget.contains(next)) close();
          }}
          className="flex w-full min-w-0 items-center gap-1.5 sm:absolute sm:top-1/2 sm:right-0 sm:w-[16.5rem] sm:-translate-y-1/2"
        >
          <div className="min-w-0 flex-1">
            <Input
              ref={inputRef}
              type="search"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Escape") return;
                if (value) setValue("");
                else close();
              }}
              placeholder={placeholder}
              aria-label={label}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              size="sm"
              className="h-10 w-full pr-3 shadow-xs sm:h-7 [&::-webkit-search-cancel-button]:appearance-none"
            />
          </div>
          <Button
            type="submit"
            variant="outline"
            size="icon-sm"
            data-search-submit
            aria-label={label}
            title={label}
            onMouseDown={(event) => event.preventDefault()}
            className="size-10 shrink-0 bg-surface-1 sm:size-7"
          >
            <SearchIcon className="size-4 sm:size-3.5" aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            data-search-cancel
            aria-label={cancelLabel}
            title={cancelLabel}
            onClick={close}
            onMouseDown={(event) => event.preventDefault()}
            className="size-10 shrink-0 sm:hidden"
          >
            <XIcon className="size-4" aria-hidden />
          </Button>
        </form>
      )}
    </div>
  );
}
