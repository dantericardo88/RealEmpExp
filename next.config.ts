import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "realempanada.com",
      },
    ],
    // Local images we allow next/image to optimize. Once localPatterns
    // is declared, ALL local image paths must match one of these — so
    // every public/ subdirectory we use needs an entry here.
    //
    // Omitting `search` (rather than setting it to "") lets any query
    // string through. The CSV loader appends ?v=<md5-prefix> to
    // /products/ URLs for content-hash cache-busting (so a replaced
    // image gets a new URL and bypasses Chrome's image cache).
    localPatterns: [
      { pathname: "/products/**" },
      { pathname: "/brand/**" },
    ],
  },
};

export default nextConfig;
