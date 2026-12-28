import Link from "next/link";
import Poster from "./Poster";

interface Props {
  href: string;
  title: string;
  meta: string;
  poster: string | null;
  badge?: string;
  points?: string;
  priority?: boolean;
}

export default function MovieCard({
  href,
  title,
  meta,
  poster,
  badge,
  points,
  priority,
}: Props) {
  return (
    <Link
      href={href}
      prefetch={false}
      className="group block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-brand-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:opacity-80"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-md border border-border-subtle bg-surface-2 transition-[border-color] duration-200 ease-soft group-hover:border-border-strong">
        <div className="absolute inset-0 transition-transform duration-300 ease-soft group-hover:scale-[1.02]">
          <Poster
            src={poster}
            alt={title}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 180px"
            priority={priority}
          />
        </div>
        {badge && (
          <span className="absolute top-1.5 left-1.5 rounded-xs border border-border-subtle bg-bg/85 px-1 py-px text-[10px] leading-4 font-medium tabular-nums text-text-secondary backdrop-blur-sm">
            {badge}
          </span>
        )}
      </div>
      <h3 className="mt-2 line-clamp-1 text-ui font-medium text-text transition-colors duration-150 group-hover:text-brand">
        {title}
      </h3>
      {points ? (
        <p className="mt-0.5 flex items-baseline justify-between gap-2 text-[11.5px] tabular-nums text-text-tertiary">
          <span className="min-w-0 truncate">{meta}</span>
          <span className="shrink-0">{points}</span>
        </p>
      ) : (
        <p className="mt-0.5 truncate text-[11.5px] tabular-nums text-text-tertiary">
          {meta}
        </p>
      )}
    </Link>
  );
}
