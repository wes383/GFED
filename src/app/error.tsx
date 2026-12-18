"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const COPY = {
  zh: {
    label: "错误",
    title: "页面加载失败",
    body: "暂时无法获取数据，请稍后重试。",
    retry: "重试",
    home: "返回首页",
  },
  en: {
    label: "Error",
    title: "This page failed to load",
    body: "The data could not be fetched right now. Please try again in a moment.",
    retry: "Try again",
    home: "Back home",
  },
};

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [locale, setLocale] = useState<"zh" | "en">("zh");

  useEffect(() => {
    setLocale(document.documentElement.lang === "en" ? "en" : "zh");
  }, []);

  useEffect(() => {
    console.error(error);
  }, [error]);

  const t = COPY[locale];

  return (
    <div className="shell flex flex-col items-start py-24 sm:py-32">
      <p className="text-[11px] tracking-[0.18em] tabular-nums text-text-quaternary">
        {t.label}
      </p>
      <h1 className="mt-3 text-[24px] font-semibold tracking-[-0.02em] text-text">
        {t.title}
      </h1>
      <p className="mt-3 max-w-[46ch] text-ui leading-relaxed text-text-secondary">
        {t.body}
      </p>
      <div className="mt-6 flex items-center gap-2">
        <Button size="sm" className="h-10 sm:h-7" onClick={reset}>
          {t.retry}
        </Button>
        <Button asChild size="sm" variant="outline" className="h-10 sm:h-7">
          <Link href="/">{t.home}</Link>
        </Button>
      </div>
    </div>
  );
}
