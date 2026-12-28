"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { LOCALE_COOKIE, type Locale } from "@/lib/prefs";

interface Props {
  locale: Locale;
  label: string;
  layout?: "icon" | "row";
}

export default function LocaleSwitch({
  locale,
  label,
  layout = "icon",
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const isRow = layout === "row";

  return (
    <Button
      variant="ghost"
      size={isRow ? "md" : "icon-sm"}
      aria-label={isRow ? undefined : label}
      title={label}
      aria-busy={pending || undefined}
      className={
        isRow
          ? "h-11 w-full justify-between rounded-xl px-3 text-[13px] font-normal text-text-secondary hover:bg-surface-2 hover:text-text"
          : "size-10 rounded-xl sm:size-7 sm:rounded-md"
      }
      onClick={() => {
        const next = locale === "zh" ? "en" : "zh";
        document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
        startTransition(() => router.refresh());
      }}
    >
      {isRow && <span>{label}</span>}
      <span
        className={
          isRow
            ? "rounded-md bg-surface-2 px-2 py-1 text-[11px] font-semibold leading-none tracking-tight text-text"
            : "text-[11px] font-semibold leading-none tracking-tight"
        }
      >
        {locale === "zh" ? "EN" : "中"}
      </span>
    </Button>
  );
}
