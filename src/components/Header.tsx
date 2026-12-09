import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n";
import HeaderNav from "./HeaderNav";
import HeaderSearch from "./HeaderSearch";
import LocaleSwitch from "./LocaleSwitch";
import ThemeSwitch from "./ThemeSwitch";

export default async function Header() {
  const { locale, t } = await getI18n();

  return (
    <header className="relative z-40 bg-bg">
      <div className="shell flex h-14 items-center gap-2">
        <div data-tone-region="left" className="flex items-center gap-2">
          <Link
            href="/"
            aria-label="GFED"
            className="-ml-1 rounded-sm px-1 py-1 font-logo text-[13px] font-semibold text-text outline-none focus-visible:ring-2 focus-visible:ring-brand-ring"
          >
            GFED
          </Link>

          <span
            aria-hidden
            className="mx-1.5 hidden h-4 w-px bg-border-subtle sm:block"
          />

          <HeaderNav
            label={t.nav.primary}
            items={[
              { href: "/awards", label: t.nav.awards },
              { href: "/lists", label: t.nav.lists },
            ]}
          />
        </div>

        <div
          data-tone-region="right"
          className="ml-auto flex items-center gap-1"
        >
          <HeaderSearch
            placeholder={t.search.placeholder}
            label={t.nav.search}
            clearLabel={t.search.clear}
          />
          <ThemeSwitch label={t.prefs.theme} />
          <LocaleSwitch locale={locale} label={t.prefs.language} />
          <Button asChild variant="ghost" size="sm">
            <Link href="/about">{t.nav.about}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
