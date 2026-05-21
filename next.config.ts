import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// unsafe-eval is only needed for Next.js Turbopack hot reload in development.
// Production builds do NOT need it — removing it significantly strengthens CSP.
const scriptSrc = isDev
  ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com"
  : "script-src 'self' 'unsafe-inline' https://js.stripe.com";

// In dev, allow connections to local Supabase Docker (default ports 54321 / 54322).
// `upgrade-insecure-requests` is also dropped in dev because Supabase local runs HTTP.
const connectSrc = isDev
  ? "connect-src 'self' http://127.0.0.1:* ws://127.0.0.1:* http://localhost:* ws://localhost:* https://*.supabase.co wss://*.supabase.co https://api.stripe.com https://checkout.stripe.com"
  : "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.stripe.com https://checkout.stripe.com";

const cspDirectives = [
  "default-src 'self'",
  scriptSrc,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co https://realempanada.com",
  "font-src 'self'",
  connectSrc,
  "frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://checkout.stripe.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
];

// upgrade-insecure-requests forces all HTTP -> HTTPS at the browser level,
// which breaks local Supabase (HTTP-only). Only emit it in production.
if (!isDev) {
  cspDirectives.push("upgrade-insecure-requests");
}

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Security-Policy",
    value: cspDirectives.join("; "),
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },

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
    // Omitting `search` lets any query string through. The CSV loader appends
    // ?v=<md5-prefix> to /products/ URLs for content-hash cache-busting.
    localPatterns: [
      { pathname: "/products/**" },
      { pathname: "/brand/**" },
    ],
  },
};

export default nextConfig;
