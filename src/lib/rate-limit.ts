import { headers } from "next/headers";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// In-memory store — sufficient for single-instance deployment.
// Replace with @upstash/ratelimit when scaling to multiple instances.
const store = new Map<string, RateLimitEntry>();

// Prune entries older than 1 hour to prevent unbounded memory growth.
let lastPruned = Date.now();
function maybePrune() {
  const now = Date.now();
  if (now - lastPruned < 60_000) return;
  lastPruned = now;
  for (const [key, entry] of store) {
    if (now > entry.resetAt) store.delete(key);
  }
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  maybePrune();
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (entry.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
    };
  }

  entry.count++;
  return {
    allowed: true,
    remaining: limit - entry.count,
    retryAfterSeconds: 0,
  };
}

// Basic IPv4/IPv6 format guard — prevents trivially malformed spoofs from
// polluting the rate limit store with garbage keys.
const IP_PATTERN = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^[0-9a-f:]+$/i;

export async function getClientIp(): Promise<string> {
  const headersList = await headers();

  // Prefer x-real-ip — on Vercel and Nginx this is set by the trusted edge
  // proxy and cannot be overridden by the client. Fall back to the leftmost
  // value of x-forwarded-for only if x-real-ip is absent.
  const realIp = headersList.get("x-real-ip")?.trim();
  if (realIp && IP_PATTERN.test(realIp)) return realIp;

  const forwarded = headersList.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded && IP_PATTERN.test(forwarded)) return forwarded;

  return "unknown";
}
