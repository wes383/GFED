"use client";

import { SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  placeholder: string;
  label: string;
}

export default function HomeSearch({ placeholder, label }: Props) {
  const router = useRouter();
  const [value, setValue] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = value.trim();
    if (!query) return;
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <form
      role="search"
      onSubmit={submit}
      className="flex w-full min-w-0 flex-1 items-center gap-2 sm:max-w-md"
    >
      <div className="relative min-w-0 flex-1">
        <SearchIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-text-quaternary"
        />
        <Input
          type="search"
          name="q"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          aria-label={label}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          className="h-9 pr-3 pl-8 text-[13px] sm:h-7 sm:pr-2.5 sm:pl-7 sm:text-[12px] [&::-webkit-search-cancel-button]:appearance-none"
        />
      </div>
      <Button type="submit" size="sm" className="h-9 px-3 sm:h-7 sm:px-2.5">
        {label}
      </Button>
    </form>
  );
}
