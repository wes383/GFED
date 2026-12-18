"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { THEME_COOKIE } from "@/lib/prefs";

export default function ThemeSwitch({ label }: { label: string }) {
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

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      aria-pressed={dark}
      title={label}
      onClick={toggle}
      className="size-10 rounded-xl sm:size-7 sm:rounded-md"
    >
      <MoonIcon className="size-3.5 dark:hidden" />
      <SunIcon className="hidden size-3.5 dark:block" />
    </Button>
  );
}
