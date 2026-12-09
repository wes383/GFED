import type { Metadata } from "next";
import { Inter, Noto_Sans_SC, Plus_Jakarta_Sans } from "next/font/google";
import { cookies } from "next/headers";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import HomeFooter from "@/components/HomeFooter";
import { getDictionary, getLocale } from "@/lib/i18n";
import { THEME_COOKIE } from "@/lib/prefs";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const notoSansSC = Noto_Sans_SC({
  weight: ["400", "500", "700"],
  variable: "--font-noto-sc",
  display: "swap",
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const t = getDictionary(await getLocale());
  return {
    title: { default: "GFED", template: "%s · GFED" },
    description: t.site.description,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locale, store] = await Promise.all([getLocale(), cookies()]);
  const theme = store.get(THEME_COOKIE)?.value === "dark" ? "dark" : "";
  const t = getDictionary(locale);

  return (
    <html
      lang={locale === "zh" ? "zh-CN" : "en"}
      className={`${inter.variable} ${plusJakarta.variable} ${notoSansSC.variable} ${theme}`}
    >
      <body className="flex min-h-screen flex-col bg-bg font-sans text-ui text-text antialiased">
        <a
          href="#content"
          className="sr-only rounded-md border border-border bg-surface-1 px-3 py-1.5 text-ui text-text focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          {t.common.skip}
        </a>
        <Header />
        <main id="content" className="flex-1">
          {children}
        </main>
        <HomeFooter>
          <Footer />
        </HomeFooter>
      </body>
    </html>
  );
}
