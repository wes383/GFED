"use client";

import { ChevronRightIcon, MenuIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type CSSProperties, useEffect, useState } from "react";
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
            className="size-10 rounded-xl aria-expanded:bg-transparent aria-expanded:text-text-secondary"
          >
            <MenuIcon className="size-4" aria-hidden />
          </Button>
        </Dialog.Trigger>
      </div>

      <Dialog.Portal>
        <Dialog.Content className="header-menu-surface fixed inset-0 z-50 bg-bg text-text outline-none sm:hidden">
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
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.25}
                    strokeLinecap="round"
                    aria-hidden
                    className="size-4"
                  >
                    <g transform="translate(12 6)">
                      <line
                        x1={-8}
                        x2={8}
                        className="menu-close-line menu-close-top"
                      />
                    </g>
                    <g transform="translate(12 12)">
                      <line
                        x1={-8}
                        x2={8}
                        className="menu-close-line menu-close-mid"
                      />
                    </g>
                    <g transform="translate(12 18)">
                      <line
                        x1={-8}
                        x2={8}
                        className="menu-close-line menu-close-bottom"
                      />
                    </g>
                  </svg>
                </Button>
              </Dialog.Close>
            </div>

            <nav
              aria-label={label}
              className="mt-2 flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pt-1"
            >
              {items.map((item, index) => {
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
                    style={{ "--menu-index": index } as CSSProperties}
                    className={cn(
                      "header-menu-item flex h-12 shrink-0 items-center justify-between rounded-xl px-3 text-[16px] font-medium outline-none transition-colors duration-150 ease-soft focus-visible:ring-2 focus-visible:ring-brand-ring",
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

            <div className="header-menu-footer space-y-1 border-t border-border-subtle py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <ThemeSwitch label={themeLabel} layout="row" />
              <LocaleSwitch
                locale={locale}
                label={languageLabel}
                layout="row"
              />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
