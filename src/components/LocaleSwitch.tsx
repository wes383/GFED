"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { LOCALE_COOKIE, type Locale } from "@/lib/prefs";

interface Props {
  locale: Locale;
  label: string;
}

export default function LocaleSwitch({ locale, label }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      aria-busy={pending || undefined}
      className="size-10 rounded-xl sm:size-7 sm:rounded-md"
      onClick={() => {
        const next = locale === "zh" ? "en" : "zh";
        document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
        startTransition(() => router.refresh());
      }}
    >
      <span className="text-[11px] font-semibold leading-none tracking-tight">
        {locale === "zh" ? "EN" : "中"}
      </span>
    </Button>
  );
}
