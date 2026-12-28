"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { THEME_COOKIE } from "@/lib/prefs";

interface Props {
  label: string;
  layout?: "icon" | "row";
}

export default function ThemeSwitch({ label, layout = "icon" }: Props) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");

    root.classList.add("theme-anim");
    root.classList.toggle("dark", next);
    setDark(next);
    document.cookie = `${THEME_COOKIE}=${next ? "dark" : "light"}; path=/; max-age=31536000; samesite=lax`;

    window.setTimeout(() => root.classList.remove("theme-anim"), 200);
  };

  const isRow = layout === "row";

  return (
    <Button
      variant="ghost"
      size={isRow ? "md" : "icon-sm"}
      aria-label={isRow ? undefined : label}
      aria-pressed={dark}
      title={label}
      onClick={toggle}
      className={
        isRow
          ? "h-11 w-full justify-between rounded-xl px-3 text-[13px] font-normal text-text-secondary hover:bg-surface-2 hover:text-text"
          : "size-10 rounded-xl sm:size-7 sm:rounded-md"
      }
    >
      {isRow && <span>{label}</span>}
      <MoonIcon
        className={isRow ? "size-4 dark:hidden" : "size-3.5 dark:hidden"}
        aria-hidden
      />
      <SunIcon
        className={isRow ? "hidden size-4 dark:block" : "hidden size-3.5 dark:block"}
        aria-hidden
      />
    </Button>
  );
}
