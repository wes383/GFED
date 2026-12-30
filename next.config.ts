import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "image.tmdb.org" },
      { protocol: "https", hostname: "wsrv.nl" },
    ],
    // TMDB already serves pre-sized artwork, and the optimizer cannot fetch
    // through the local fake-IP proxy.
    unoptimized: true,
  },
  // OG image routes read their bundled fonts at runtime.
  outputFileTracingIncludes: {
    "/*": ["./assets/og/**/*"],
  },
  async redirects() {
    return [
      { source: "/about", destination: "/methodology", permanent: true },
      {
        source: "/about/scoring/2026-12-16",
        destination: "/methodology/2026-12-16",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
