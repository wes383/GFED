import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fill } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import {
  FULL_PAGE_LIMIT,
  pageHref,
  paginationItems,
  type PageParams,
} from "@/lib/pagination";
import PageJumpForm from "./PageJumpForm";
import RoutePending from "./RoutePending";

interface Props {
  basePath: string;
  params: PageParams;
  page: number;
  totalPages: number;
  t: Dictionary;
}

const pageItemClass =
  "flex h-10 min-w-10 items-center justify-center rounded-md px-2 text-[13px] tabular-nums sm:h-7 sm:min-w-7 sm:px-1.5 sm:text-[12px]";

const pageLinkClass = `${pageItemClass} relative text-text-secondary outline-none transition-colors duration-150 ease-soft hover:bg-surface-2 hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-3`;

const currentPageClass = `${pageItemClass} border border-border-strong bg-surface-3 font-medium text-text`;

export default function Pagination({
  basePath,
  params,
  page,
  totalPages,
  t,
}: Props) {
  if (totalPages <= 1) return null;

  const href = (target: number) => pageHref(basePath, params, target);
  const items = paginationItems(page, totalPages);

  return (
    <nav
      aria-label={fill(t.common.pageOf, { page, total: totalPages })}
      className="mt-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-3"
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

      <div className="order-last flex w-full flex-col items-center gap-3 sm:order-none sm:w-auto sm:flex-1 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-6 sm:gap-y-3">
        <ol className="flex flex-wrap items-center justify-center gap-1">
          {items.map((item, index) =>
            item === "ellipsis" ? (
              <li
                key={`ellipsis-${index}`}
                aria-hidden
                className="flex h-10 w-7 select-none items-center justify-center text-[12px] text-text-quaternary sm:h-7"
              >
                …
              </li>
            ) : item === page ? (
              <li key={item}>
                <span aria-current="page" className={currentPageClass}>
                  {item}
                </span>
              </li>
            ) : (
              <li key={item}>
                <Link
                  href={href(item)}
                  prefetch={false}
                  aria-label={fill(t.common.pageNumber, { n: item })}
                  className={pageLinkClass}
                >
                  {item}
                  <RoutePending className="absolute bottom-1.5 left-1/2 -translate-x-1/2 sm:bottom-1" />
                </Link>
              </li>
            ),
          )}
        </ol>

        {totalPages > FULL_PAGE_LIMIT && (
          <PageJumpForm
            key={page}
            basePath={basePath}
            params={params}
            page={page}
            totalPages={totalPages}
            before={t.common.pageJumpBefore}
            after={t.common.pageJumpAfter}
            inputLabel={t.common.pageJumpInput}
            actionLabel={t.common.pageJumpAction}
          />
        )}
      </div>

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
