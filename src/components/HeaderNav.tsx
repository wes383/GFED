"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface Item {
  href: string;
  label: string;
  toneRegion?: string;
}

interface Props {
  items: Item[];
  label: string;
}

export default function HeaderNav({ items, label }: Props) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className="flex items-center gap-2 font-medium">
      {items.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            data-tone-region={item.toneRegion}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-7 items-center rounded-md px-2 text-[13px] transition-colors duration-150 ease-soft",
              "outline-none focus-visible:ring-2 focus-visible:ring-brand-ring",
              active
                ? "bg-surface-3 text-text"
                : "text-text-secondary hover:bg-surface-2 hover:text-text",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
