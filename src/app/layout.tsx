import type { Metadata } from "next";
import { Inter, Noto_Sans_SC, Plus_Jakarta_Sans } from "next/font/google";
import { cookies, headers } from "next/headers";
import { Analytics } from "@vercel/analytics/next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import HomeFooter from "@/components/HomeFooter";
import ImageProxyProvider from "@/components/ImageProxyProvider";
import JsonLd from "@/components/JsonLd";
import { getDictionary, getLocale } from "@/lib/i18n";
import { THEME_COOKIE } from "@/lib/prefs";
import { SITE_URL } from "@/lib/site";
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
  const locale = await getLocale();
  const t = getDictionary(locale);

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: "GFED",
    title: { default: "GFED", template: "%s · GFED" },
    description: t.site.description,
    openGraph: {
      title: "GFED",
      description: t.site.description,
      siteName: "GFED",
      type: "website",
      locale: locale === "zh" ? "zh_CN" : "en_US",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locale, store] = await Promise.all([getLocale(), cookies()]);
  const theme = store.get(THEME_COOKIE)?.value === "dark" ? "dark" : "";
  const headerStore = await headers();
  // TMDB's image host is unreliable from mainland China, so those visits start
  // on the proxy instead of waiting for a failed direct request. Cloudflare's
  // header comes first: behind its proxy Vercel only sees Cloudflare's IP. An
  // unknown country is treated the same way, otherwise hosts without a geo
  // header (local dev, other platforms) would flash while switching.
  const country = (
    headerStore.get("cf-ipcountry") ??
    headerStore.get("x-vercel-ip-country") ??
    ""
  ).toUpperCase();
  const preferProxy = country === "CN" || country === "";
  const t = getDictionary(locale);
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "GFED",
    url: SITE_URL,
    description: t.site.description,
    inLanguage: locale === "zh" ? "zh-CN" : "en",
  };

  return (
    <html
      lang={locale === "zh" ? "zh-CN" : "en"}
      className={`${inter.variable} ${plusJakarta.variable} ${notoSansSC.variable} ${theme}`}
    >
      <body className="flex min-h-screen flex-col bg-bg font-sans text-ui text-text antialiased">
        <ImageProxyProvider defaultUseProxy={preferProxy}>
          <JsonLd data={website} />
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
        </ImageProxyProvider>
        <Analytics />
      </body>
    </html>
  );
}
