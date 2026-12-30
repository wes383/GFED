export type PageParams = Record<string, string | string[] | undefined>;

export type PageItem = number | "ellipsis";

/** Above this many pages, the middle of the range collapses to ellipses. */
export const FULL_PAGE_LIMIT = 7;

/** Builds a page URL, preserving every active filter or search parameter. */
export function pageHref(
  basePath: string,
  params: PageParams,
  target: number,
): string {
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
}

/**
 * Page numbers to render in the paginator, with "ellipsis" markers standing in
 * for skipped ranges. The first, last and current pages are always present.
 */
export function paginationItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 1) return [];
  if (totalPages <= FULL_PAGE_LIMIT) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const current = Math.min(Math.max(page, 1), totalPages);
  if (current <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis", totalPages];
  }
  if (current >= totalPages - 3) {
    return [
      1,
      "ellipsis",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", totalPages];
}
