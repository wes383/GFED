import Link from "next/link";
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
        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/"
            aria-label="GFED"
            data-tone-region="logo"
            className="-ml-2 rounded-sm px-2 py-1.5 font-logo text-[13px] font-semibold text-text outline-none focus-visible:ring-2 focus-visible:ring-brand-ring sm:py-1"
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
              {
                href: "/awards",
                label: t.nav.awards,
                toneRegion: "awards",
              },
              {
                href: "/lists",
                label: t.nav.lists,
                toneRegion: "lists",
              },
            ]}
          />
        </div>

        <div className="ml-auto flex items-center gap-0.5 [&_svg]:stroke-[2.25] sm:gap-1">
          <HeaderSearch
            placeholder={t.search.placeholder}
            label={t.nav.search}
          />
          <div data-tone-region="theme" className="flex">
            <ThemeSwitch label={t.prefs.theme} />
          </div>
          <div data-tone-region="locale" className="flex">
            <LocaleSwitch locale={locale} label={t.prefs.language} />
          </div>
        </div>
      </div>
    </header>
  );
}
