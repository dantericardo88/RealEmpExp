# SPEC: Security Hardening Sprint

## Feature Summary
Harden the Real Empanada Web platform against the confirmed vulnerability set.
Goal: OWASP Top 10 compliance, all routes protected at the server layer,
zero high/critical npm CVEs, and PIPEDA soft-delete on catering leads.

## Constitution Reference
See `CONSTITUTION.md` — "Security is load-bearing, not decorative."

## User Stories
- As a customer, I need my account dashboard to be inaccessible to unauthenticated
  users even if the middleware fails.
- As an admin, I need the admin console to reject non-staff users at the layout
  level, not just the navigation.
- As the platform, I need security headers on every response to prevent
  clickjacking, MIME sniffing, and protocol downgrade attacks.
- As the platform, I need the catering quote form rate-limited to prevent
  spam and abuse without blocking real customers.
- As a Canadian customer, I need my catering lead data to be soft-deleted
  (recoverable) rather than immediately purged, in compliance with PIPEDA.

## Acceptance Criteria

### AC-1: Middleware restored (CRITICAL)
- [ ] `src/middleware.ts` exists and exports `middleware` function (not `proxy`)
- [ ] `src/proxy.ts` is removed or renamed so it cannot shadow middleware
- [ ] Unauthenticated GET to `/dashboard` redirects to `/login`
- [ ] Unauthenticated GET to `/admin` redirects to `/login`
- [ ] Authenticated non-staff GET to `/admin` redirects to `/dashboard`

### AC-2: Defense-in-depth layout guards
- [ ] `src/app/admin/layout.tsx` calls `supabase.auth.getUser()` server-side
  and redirects to `/login` if no user, `/dashboard` if not staff
- [ ] `src/app/(dashboard)/layout.tsx` redirects to `/login` if no user

### AC-3: Security headers
- [ ] `next.config.ts` sets `X-Frame-Options: DENY`
- [ ] `next.config.ts` sets `X-Content-Type-Options: nosniff`
- [ ] `next.config.ts` sets `Strict-Transport-Security` with 2-year max-age
- [ ] `next.config.ts` sets `Referrer-Policy: strict-origin-when-cross-origin`
- [ ] `next.config.ts` sets `Content-Security-Policy` covering all known origins
- [ ] `next.config.ts` sets `Permissions-Policy` locking camera/mic/geolocation

### AC-4: Rate limiting
- [ ] `src/lib/rate-limit.ts` provides a server-side rate limiter
- [ ] `createCateringLead` action: max 5 submissions per IP per 15 minutes
- [ ] `bootstrapProfile` action: max 3 signups per IP per hour
- [ ] Rate limit errors return user-friendly messages, not stack traces

### AC-5: Stripe webhook (confirmed safe — documented)
- [ ] `route.ts` uses `request.text()` raw body — already correct, no change needed
- [ ] Document this in a code comment so it is never "optimized" away

### AC-6: PIPEDA soft-delete (migration 00018)
- [ ] `catering_leads` table has `deleted_at TIMESTAMPTZ` column
- [ ] RLS policy blocks SELECT on soft-deleted rows for non-admin roles
- [ ] `deleteCateringLead` admin action sets `deleted_at` instead of hard-deleting

### AC-7: npm audit
- [ ] `npm audit` reports zero high or critical severity CVEs

## Task Breakdown
| # | Task | Parallel? |
|---|---|---|
| T1 | Create `src/middleware.ts`, delete `src/proxy.ts` | No |
| T2 | Add auth guard to `src/app/admin/layout.tsx` | After T1 |
| T3 | Add auth guard to `src/app/(dashboard)/layout.tsx` | After T1 |
| T4 | Add security headers to `next.config.ts` | Yes (parallel with T2/T3) |
| T5 | Create `src/lib/rate-limit.ts` | Yes |
| T6 | Apply rate limiting to `catering.ts` and `auth.ts` actions | After T5 |
| T7 | Create migration `00018_catering_soft_delete.sql` | Yes |
| T8 | Run `npm audit --fix` and resolve CVEs | Yes |
| T9 | Run `next build` and verify zero errors | After all above |

## Dependencies & Risks
- No new npm packages required (rate limiter is in-memory Map — sufficient for
  single-instance deployment; upgrade to Upstash when scaling to multiple instances)
- Migration 00018 requires `supabase db push` against the hosted project
- HSTS header is production-only concern; dev runs on HTTP so no functional impact
