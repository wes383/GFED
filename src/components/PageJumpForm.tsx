"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { usePendingNav } from "@/components/PendingNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHref, type PageParams } from "@/lib/pagination";

interface Props {
  basePath: string;
  params: PageParams;
  page: number;
  totalPages: number;
  /** Text shown before the input, e.g. "跳至" / "Go to page". */
  before: string;
  /** Text shown after the input, e.g. "页" (empty in English). */
  after: string;
  inputLabel: string;
  actionLabel: string;
}

/** Numeric page jump: type a page number and submit to navigate there. */
export default function PageJumpForm({
  basePath,
  params,
  page,
  totalPages,
  before,
  after,
  inputLabel,
  actionLabel,
}: Props) {
  const router = useRouter();
  const { run } = usePendingNav();
  const inputId = useId();
  // The parent keys this form by `page`, so the value starts on the current
  // page again after every navigation.
  const [value, setValue] = useState(String(page));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!value) {
      setValue(String(page));
      return;
    }

    const target = Math.min(Math.max(Number(value), 1), totalPages);
    setValue(String(target));
    if (target === page) return;

    const href = pageHref(basePath, params, target);
    run(() => router.push(href));
  };

  return (
    <form
      onSubmit={submit}
      className="flex items-center gap-1.5 text-[12px] text-text-tertiary sm:text-[11.5px]"
    >
      <label htmlFor={inputId} className="whitespace-nowrap">
        {before}
      </label>
      <Input
        id={inputId}
        type="text"
        inputMode="numeric"
        enterKeyHint="go"
        autoComplete="off"
        aria-label={inputLabel}
        value={value}
        onChange={(event) =>
          setValue(event.target.value.replace(/\D/g, "").slice(0, 6))
        }
        onFocus={(event) => event.currentTarget.select()}
        onBlur={() => {
          if (!value) setValue(String(page));
        }}
        className="h-10 w-14 px-1.5 text-center text-[16px] tabular-nums sm:h-7 sm:w-12 sm:text-[12px]"
      />
      {after && <span className="whitespace-nowrap">{after}</span>}
      <Button
        type="submit"
        variant="outline"
        size="sm"
        className="h-10 min-w-12 sm:h-7 sm:min-w-7"
      >
        {actionLabel}
      </Button>
    </form>
  );
}
