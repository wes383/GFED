"use client";

import { ChevronRightIcon, Loader2Icon, MenuIcon } from "lucide-react";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import {
  type CSSProperties,
  type MouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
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

/** Renders nothing; watches its parent Link's pending transition. */
function MenuLinkStatus({
  href,
  onSettled,
}: {
  href: string;
  onSettled: (href: string) => void;
}) {
  const { pending } = useLinkStatus();
  const wasPending = useRef(false);

  useEffect(() => {
    if (pending) {
      wasPending.current = true;
    } else if (wasPending.current) {
      wasPending.current = false;
      onSettled(href);
    }
  }, [pending, href, onSettled]);

  return null;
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
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const pendingHrefRef = useRef<string | null>(null);
  // Avoid leaving focus on the hamburger button after a tap closes the menu;
  // keyboard users still get focus restored on close.
  const inputRef = useRef<"pointer" | "keyboard">("pointer");

  useEffect(() => {
    if (!open) return;
    const markPointer = () => {
      inputRef.current = "pointer";
    };
    const markKeyboard = () => {
      inputRef.current = "keyboard";
    };
    window.addEventListener("pointerdown", markPointer, true);
    window.addEventListener("keydown", markKeyboard, true);
    return () => {
      window.removeEventListener("pointerdown", markPointer, true);
      window.removeEventListener("keydown", markKeyboard, true);
    };
  }, [open]);

  const closeMenu = useCallback(() => {
    pendingHrefRef.current = null;
    setPendingHref(null);
    setOpen(false);
  }, []);

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  // Close only once the navigation transition commits so the outgoing page
  // never flashes underneath the closing menu.
  const handleSettled = useCallback(
    (href: string) => {
      if (pendingHrefRef.current === href) closeMenu();
    },
    [closeMenu],
  );

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      closeMenu();
      return;
    }
    if (href === window.location.pathname && !window.location.search) {
      event.preventDefault();
      closeMenu();
      return;
    }
    pendingHrefRef.current = href;
    setPendingHref(href);
  };

  // The trigger is hidden at sm; close an open sheet when resizing to desktop.
  useEffect(() => {
    const media = window.matchMedia("(min-width: 640px)");
    const sync = () => {
      if (media.matches) closeMenu();
    };
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [closeMenu]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setOpen(true);
        else closeMenu();
      }}
    >
      <div
        data-header-menu
        data-tone-region="menu"
        className="flex sm:hidden"
        onPointerDownCapture={() => {
          inputRef.current = "pointer";
        }}
        onKeyDownCapture={() => {
          inputRef.current = "keyboard";
        }}
      >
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
        <Dialog.Overlay className="fixed inset-0 z-40 bg-transparent sm:hidden" />
        <Dialog.Content
          className="header-menu-surface fixed inset-0 z-50 bg-bg text-text outline-none sm:hidden"
          onCloseAutoFocus={(event) => {
            if (inputRef.current === "pointer") event.preventDefault();
          }}
        >
          <Dialog.Description className="sr-only">
            {label}
          </Dialog.Description>

          <div className="shell flex h-dvh flex-col">
            <div className="flex h-14 shrink-0 items-center justify-end">
              <Dialog.Title className="sr-only">{label}</Dialog.Title>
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
                const pending = pendingHref === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={false}
                    aria-current={active ? "page" : undefined}
                    aria-busy={pending || undefined}
                    onClick={(event) => handleLinkClick(event, item.href)}
                    style={{ "--menu-index": index } as CSSProperties}
                    className={cn(
                      "header-menu-item flex h-12 shrink-0 items-center justify-between rounded-xl px-3 text-[16px] font-medium outline-none transition-[background-color,color,opacity] duration-150 ease-soft focus-visible:ring-2 focus-visible:ring-brand-ring",
                      active || pending
                        ? "bg-surface-3 text-text"
                        : "text-text-secondary hover:bg-surface-2 hover:text-text",
                      pendingHref && !pending && "opacity-50",
                    )}
                  >
                    <MenuLinkStatus
                      href={item.href}
                      onSettled={handleSettled}
                    />
                    <span>{item.label}</span>
                    {pending ? (
                      <Loader2Icon
                        className="size-3.5 animate-spin text-text-tertiary"
                        aria-hidden
                      />
                    ) : (
                      <ChevronRightIcon
                        className="size-4 text-text-quaternary"
                        aria-hidden
                      />
                    )}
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
