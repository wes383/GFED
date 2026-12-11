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
};

export default nextConfig;
