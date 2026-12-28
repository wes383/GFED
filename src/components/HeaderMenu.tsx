"use client";

import { ChevronRightIcon, MenuIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/lib/prefs";
import { cn } from "@/lib/utils";
import LocaleSwitch from "./LocaleSwitch";
import ThemeSwitch from "./ThemeSwitch";

interface Item {
  href: string;
  label: string;
}

interface Props {
  items: Item[];
  locale: Locale;
  label: string;
  closeLabel: string;
  themeLabel: string;
  languageLabel: string;
}

export default function HeaderMenu({
  items,
  locale,
  label,
  closeLabel,
  themeLabel,
  languageLabel,
}: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // The trigger is hidden at sm; close an open sheet when resizing to desktop.
  useEffect(() => {
    const media = window.matchMedia("(min-width: 640px)");
    const sync = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <div data-header-menu data-tone-region="menu" className="flex sm:hidden">
        <Dialog.Trigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            title={label}
            className="size-10 rounded-xl"
          >
            <MenuIcon className="size-4" aria-hidden />
          </Button>
        </Dialog.Trigger>
      </div>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 duration-150 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0 sm:hidden" />
        <Dialog.Content className="fixed inset-0 z-50 bg-bg text-text outline-none duration-150 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0 sm:hidden">
          <Dialog.Description className="sr-only">
            {label}
          </Dialog.Description>

          <div className="shell flex h-dvh flex-col">
            <div className="flex h-14 shrink-0 items-center justify-between">
              <Dialog.Title className="text-[14px] font-medium text-text">
                {label}
              </Dialog.Title>
              <Dialog.Close asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={closeLabel}
                  className="size-10 rounded-xl"
                >
                  <XIcon className="size-4" aria-hidden />
                </Button>
              </Dialog.Close>
            </div>

            <nav
              aria-label={label}
              className="mt-2 flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pt-1"
            >
              {items.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={false}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex h-12 shrink-0 items-center justify-between rounded-xl px-3 text-[16px] font-medium outline-none transition-colors duration-150 ease-soft focus-visible:ring-2 focus-visible:ring-brand-ring",
                      active
                        ? "bg-surface-3 text-text"
                        : "text-text-secondary hover:bg-surface-2 hover:text-text",
                    )}
                  >
                    <span>{item.label}</span>
                    <ChevronRightIcon
                      className="size-4 text-text-quaternary"
                      aria-hidden
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="space-y-2 border-t border-border-subtle px-1 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[13px] text-text-secondary">
                  {themeLabel}
                </span>
                <ThemeSwitch label={themeLabel} />
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[13px] text-text-secondary">
                  {languageLabel}
                </span>
                <LocaleSwitch locale={locale} label={languageLabel} />
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
