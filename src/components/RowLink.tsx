import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";

interface Props {
  href: string;
  title: string;
  /** Secondary form of the title, e.g. the original-language name. */
  titleAlt?: string;
  description?: string;
  /** Line on the right, e.g. edition counts or a year range. */
  meta?: string;
}

/**
 * A single-row link. Renders its own `li` so the divider can be inset to match
 * the row's horizontal padding.
 */
export default function RowLink({
  href,
  title,
  titleAlt,
  description,
  meta,
}: Props) {
  return (
    <li className="relative before:absolute before:inset-x-3 before:top-0 before:h-px before:bg-border-subtle before:content-[''] first:before:hidden hover:before:hidden [&:hover+li]:before:hidden">
      <Link
        href={href}
        prefetch={false}
        className="group relative flex items-start gap-3 rounded-md px-3 py-3 outline-none transition-colors duration-150 ease-soft hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-2 before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-bottom-px before:rounded-md before:border before:border-border-subtle before:opacity-0 before:transition-opacity before:duration-150 before:content-[''] hover:before:opacity-100"
      >
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13.5px] font-medium text-text transition-colors duration-150 group-hover:text-brand">
            {title}
            {titleAlt && (
              <span className="ml-2 hidden text-[11.5px] font-normal text-text-quaternary sm:inline">
                {titleAlt}
              </span>
            )}
          </div>
          {description && (
            <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-text-tertiary">
              {description}
            </p>
          )}
          {meta && (
            <p className="mt-1 text-[11px] tabular-nums text-text-quaternary sm:hidden">
              {meta}
            </p>
          )}
        </div>

        {meta && (
          <span className="hidden shrink-0 text-[11px] tabular-nums text-text-tertiary sm:block">
            {meta}
          </span>
        )}

        <ArrowUpRightIcon
          aria-hidden
          className="mt-0.5 hidden size-3.5 shrink-0 text-text-quaternary opacity-0 transition-opacity duration-150 group-hover:opacity-100 sm:block"
        />
      </Link>
    </li>
  );
}
