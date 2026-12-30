import Link from "next/link";
import { getI18n } from "@/lib/i18n";

const linkClass =
  "inline-flex min-h-10 items-center rounded-sm px-1 -mx-1 outline-none transition-colors duration-150 hover:text-text active:bg-surface-2 active:text-text focus-visible:ring-2 focus-visible:ring-brand-ring sm:min-h-0 sm:py-1";

export default async function Footer() {
  const { t } = await getI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-border-subtle">
      <div className="shell flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11.5px] tabular-nums text-text-quaternary">
          © {year} GFED
        </p>

        <nav
          aria-label={t.footer.nav}
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-text-tertiary"
        >
          <Link href="/methodology" className={linkClass}>
            {t.footer.methodology}
          </Link>
          <Link href="/about" className={linkClass}>
            {t.nav.about}
          </Link>
          <Link href="/changelog" className={linkClass}>
            {t.footer.changelog}
          </Link>
          <Link href="/privacy" className={linkClass}>
            {t.footer.privacy}
          </Link>
          <Link href="/terms" className={linkClass}>
            {t.footer.terms}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
