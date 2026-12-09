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
  clearLabel: string;
}

export default function HeaderSearch({
  placeholder,
  label,
  clearLabel,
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
      inputRef.current?.focus();
      return;
    }
    router.push(`/search?q=${encodeURIComponent(query)}`);
    close();
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        title={label}
        aria-hidden={open || undefined}
        tabIndex={open ? -1 : undefined}
        onClick={() => setOpen(true)}
        className={open ? "invisible" : undefined}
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
          className="absolute top-1/2 right-0 z-50 w-[min(15rem,calc(100vw-6rem))] -translate-y-1/2"
        >
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-text-quaternary"
          />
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
            className="pr-8 pl-8 shadow-xs [&::-webkit-search-cancel-button]:appearance-none"
          />
          <button
            type="button"
            onClick={close}
            aria-label={clearLabel}
            className="absolute top-1/2 right-1 grid size-5 -translate-y-1/2 place-items-center rounded-sm text-text-quaternary transition-colors duration-150 hover:bg-surface-3 hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring focus-visible:outline-none"
          >
            <XIcon className="size-3" />
          </button>
        </form>
      )}
    </div>
  );
}
