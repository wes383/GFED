"use client";

import { SearchIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  placeholder: string;
  label: string;
}

export default function HeaderSearch({ placeholder, label }: Props) {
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
      inputRef.current?.focus();
      return;
    }
    router.push(`/search?q=${encodeURIComponent(query)}`);
    close();
  };

  return (
    <div data-header-search data-tone-region="search" className="relative">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        title={label}
        aria-hidden={open || undefined}
        tabIndex={open ? -1 : undefined}
        onClick={() => setOpen(true)}
        className={`size-9 sm:size-7 ${open ? "invisible" : ""}`}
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
          className="absolute top-1/2 right-0 z-50 w-[15rem] max-sm:w-full -translate-y-1/2"
        >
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
            className="h-9 pr-9 shadow-xs sm:h-7 sm:pr-8 [&::-webkit-search-cancel-button]:appearance-none"
          />
          <button
            type="submit"
            aria-label={label}
            title={label}
            onMouseDown={(event) => event.preventDefault()}
            className="absolute top-1/2 right-1 grid size-7 -translate-y-1/2 place-items-center rounded-sm text-text-quaternary transition-colors duration-150 hover:bg-surface-3 hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring focus-visible:outline-none sm:size-5"
          >
            <SearchIcon className="size-3.5" />
          </button>
        </form>
      )}
    </div>
  );
}
