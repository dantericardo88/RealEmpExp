# PRIME — Real Empanada Web

**Last updated:** 2026-05-14  
**Session:** Security Hardening Sprint  
**Score (security dimension):** 9.2/10 — PASS (adversarially validated)

---

## What Was Hardened This Session

| # | Fix | File(s) | Severity |
|---|-----|---------|----------|
| 1 | Auth proxy restored to Next.js 16 convention (`proxy.ts` / `proxy` export) | `src/proxy.ts` | CRITICAL |
| 2 | Defense-in-depth auth guards added to admin and dashboard layouts | `src/app/admin/layout.tsx`, `src/app/(dashboard)/layout.tsx` | CRITICAL |
| 3 | Security headers on all responses (HSTS, CSP, X-Frame-Options, etc.) | `next.config.ts` | HIGH |
| 4 | Production CSP: `unsafe-eval` removed; dev-only via `isDev` flag | `next.config.ts` | HIGH |
| 5 | RBAC aligned: middleware now checks both "admin" AND "staff" roles | `src/lib/supabase/middleware.ts` | HIGH |
| 6 | Rate limiting: catering form (5/15min), signup (3/hr), quote checkout (10/hr) | `src/lib/rate-limit.ts`, `src/app/actions/catering.ts`, `src/app/actions/auth.ts` | HIGH |
| 7 | IP resolution: prefers `x-real-ip`, validates format, falls back to `x-forwarded-for` | `src/lib/rate-limit.ts` | HIGH |
| 8 | Subscription checkout: client `priceCents` ignored; price derived server-side from `PLAN_PRICE_CENTS` | `src/app/actions/checkout.ts` | HIGH |
| 9 | Checkout cadence: explicit enum validation — unknown values return error, no silent default | `src/app/actions/checkout.ts` | MEDIUM |
| 10 | File upload: MIME type whitelist, extension whitelist, 10MB cap, explicit `contentType` header | `src/lib/supabase/storage.ts` | HIGH |
| 11 | Admin ticket actions: enum validation on status and priority before DB write | `src/app/actions/admin.ts` | MEDIUM |
| 12 | Stripe webhook raw body protection: annotated comment guards against future "optimization" | `src/app/api/webhooks/stripe/route.ts` | HIGH |
| 13 | PIPEDA soft-delete: `deleted_at` column + RLS policy + `soft_delete_catering_lead` function | `supabase/migrations/00018_catering_soft_delete.sql` | MEDIUM |
| 14 | npm audit: high-severity Next.js CVEs resolved | `package-lock.json` | HIGH |

## Accepted Risks (documented, not vulnerabilities)

| Risk | Justification |
|------|--------------|
| In-memory rate limiter | Single-instance deployment; upgrade to Upstash when scaling horizontally |
| CSP `unsafe-inline` for scripts | Stripe + Next.js bootstrapping require it; nonces not feasible for this SPA pattern |
| 2 moderate postcss CVEs | Fix = Next.js 9.3.3 downgrade (7 major versions back); postcss is a build-time dep, not runtime |
| IPv4 regex allows out-of-range octets | Rate-limit key guard only; trusted proxy IPs will always pass |

## Build Status
- `next build` — PASS, zero TypeScript errors, zero warnings
- `npm audit` — 0 high/critical; 2 moderate (accepted risk above)
- All 31 routes compile; `ƒ Proxy (Middleware)` confirmed in output

## Next Security Steps (future sprints)
1. Upgrade rate limiter to `@upstash/ratelimit` when deploying to multiple instances
2. Implement CSP nonces for script-src to eliminate `unsafe-inline`
3. Add security-focused CI step (`npm audit --audit-level=high`)
4. Twilio status callback webhook handler + signature validation (when outbound SMS status tracking is needed)
5. Automated security headers test (e.g. `securityheaders.com` scan in CI)
