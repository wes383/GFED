import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "image.tmdb.org" }],
    // TMDB already serves pre-sized artwork, and the optimizer cannot fetch
    // through the local fake-IP proxy.
    unoptimized: true,
  },
};

export default nextConfig;
