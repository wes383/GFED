import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fill } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import RoutePending from "./RoutePending";

interface Props {
  basePath: string;
  params: Record<string, string | string[] | undefined>;
  page: number;
  totalPages: number;
  t: Dictionary;
}

export default function Pagination({
  basePath,
  params,
  page,
  totalPages,
  t,
}: Props) {
  if (totalPages <= 1) return null;

  const href = (target: number) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (Array.isArray(value)) {
        for (const item of value) if (item) search.append(key, item);
      } else if (value) {
        search.set(key, value);
      }
    }
    search.set("page", String(target));
    return `${basePath}?${search.toString()}`;
  };

  return (
    <nav
      aria-label={fill(t.common.pageOf, { page, total: totalPages })}
      className="mt-10 flex items-center justify-between gap-4"
    >
      <div className="w-28">
        {page > 1 ? (
          <Button asChild variant="outline" size="sm" className="h-10 sm:h-7">
            <Link href={href(page - 1)}>
              <ArrowLeftIcon />
              {t.common.prev}
              <RoutePending />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled className="h-10 sm:h-7">
            <ArrowLeftIcon />
            {t.common.prev}
          </Button>
        )}
      </div>

      <span className="text-[11.5px] tabular-nums text-text-tertiary">
        {fill(t.common.pageOf, { page, total: totalPages })}
      </span>

      <div className="flex w-28 justify-end">
        {page < totalPages ? (
          <Button asChild variant="outline" size="sm" className="h-10 sm:h-7">
            <Link href={href(page + 1)}>
              {t.common.next}
              <RoutePending />
              <ArrowRightIcon />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled className="h-10 sm:h-7">
            {t.common.next}
            <ArrowRightIcon />
          </Button>
        )}
      </div>
    </nav>
  );
}
