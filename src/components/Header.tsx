import Link from "next/link";
import { getI18n } from "@/lib/i18n";
import HeaderMenu from "./HeaderMenu";
import HeaderNav from "./HeaderNav";
import HeaderSearch from "./HeaderSearch";
import LocaleSwitch from "./LocaleSwitch";
import ThemeSwitch from "./ThemeSwitch";

export default async function Header() {
  const { locale, t } = await getI18n();

  return (
    <header className="relative z-40 bg-bg">
      <div className="shell flex h-14 items-center gap-1 sm:gap-2">
        <div data-header-left className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/"
            aria-label="GFED"
            data-tone-region="logo"
            className="-ml-2 flex h-10 items-center rounded-xl pr-1.5 pl-2 font-logo text-[13px] font-semibold text-text outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-2 sm:h-7 sm:rounded-sm sm:pr-2"
          >
            GFED
          </Link>

          <div className="hidden sm:block">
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
                {
                  href: "/movies",
                  label: t.nav.movies,
                  toneRegion: "movies",
                },
                {
                  href: "/topics",
                  label: t.nav.topics,
                  toneRegion: "topics",
                },
              ]}
            />
          </div>
        </div>

        <div
          data-header-right
          className="ml-auto flex items-center gap-1.5 [&_svg]:stroke-[2.25] sm:gap-2"
        >
          <HeaderSearch
            placeholder={t.search.placeholder}
            label={t.nav.search}
            cancelLabel={t.search.cancel}
          />
          <div data-tone-region="theme" className="hidden sm:flex">
            <ThemeSwitch label={t.prefs.theme} />
          </div>
          <div data-tone-region="locale" className="hidden sm:flex">
            <LocaleSwitch locale={locale} label={t.prefs.language} />
          </div>
          <HeaderMenu
            locale={locale}
            label={t.nav.menu}
            closeLabel={t.common.close}
            themeLabel={t.prefs.theme}
            languageLabel={t.prefs.language}
            items={[
              { href: "/awards", label: t.nav.awards },
              { href: "/lists", label: t.nav.lists },
              { href: "/movies", label: t.nav.movies },
              { href: "/topics", label: t.nav.topics },
              { href: "/methodology", label: t.nav.methodology },
              { href: "/about", label: t.nav.about },
            ]}
          />
        </div>
      </div>
    </header>
  );
}
