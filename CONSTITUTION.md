# Real Empanada Web — Project Constitution

## Mission
Deliver a reliable, secure meal subscription platform for Real Empanada customers
in Canada. Every technical decision must protect customer data, maintain trust,
and support the business without creating unnecessary complexity.

## Non-Negotiable Principles

### 1. Security is load-bearing, not decorative
- All routes that serve private data must be protected at the server layer — not
  just in the UI. Middleware + layout-level guards are both required (defense in depth).
- No secret (service role key, Stripe key, Twilio auth token) may ever be reachable
  from a client component or a public API route.
- All external webhook payloads (Stripe, Twilio) must be signature-verified before
  any database write occurs.
- Rate limiting on all unauthenticated mutation endpoints is required in production.

### 2. Data belongs to customers
- Canadian law (PIPEDA) applies. Personal data (names, emails, phones, addresses)
  must have a documented retention policy.
- Soft-delete over hard-delete for any table that holds PII. Purge jobs, not instant erasure.
- Supabase RLS policies are the last line of defense — every user-facing table must
  have them even if middleware and layouts also check auth.

### 3. Payments are sacred
- Stripe webhook handlers must use the raw request body for signature verification.
- All payment operations must be idempotent (safe to replay on Stripe retry).
- Pricing must be computed server-side from the database, never from client input.

### 4. Simplicity over cleverness
- Prefer explicit server-side checks over implicit middleware-only protection.
- No feature flags, no backwards-compatibility shims unless actively required.
- Three similar lines beat a premature abstraction.

### 5. The build is always green
- `next build` must pass before any code ships.
- `npm audit` must report zero high/critical CVEs.
- TypeScript strict mode — no `any` casts except where the external API forces it.

## Technology Stack (locked)
- **Runtime**: Next.js 16 App Router, React 19, TypeScript
- **Styling**: Tailwind CSS v4 (utility-first, no CSS modules)
- **Database**: Supabase (PostgreSQL + RLS + Auth)
- **Payments**: Stripe (subscriptions + one-time checkout + webhooks)
- **Notifications**: Twilio SMS (outbound only, admin alerts)
- **Validation**: Zod (server-side re-validation mandatory on all mutations)
- **Icons**: Lucide React

## Quality Dimensions (target ≥ 9.0 across all)
- Security: OWASP Top 10 compliance, auth guards, webhook verification, rate limiting
- Reliability: idempotent operations, graceful error handling, no silent failures
- Correctness: server-side validation, RLS enforced, pricing computed from DB
- Maintainability: clear server action boundaries, no logic in layouts
- Compliance: PIPEDA soft-delete, data retention policy documented

## Route Authorization Matrix
| Route group | Who can access | Enforced where |
|---|---|---|
| `/(marketing)/*` | Everyone | — |
| `/(auth)/*` | Unauthenticated only (redirect if signed in) | Middleware |
| `/(dashboard)/*` | Authenticated users | Middleware + layout redirect |
| `/admin/*` | Staff role only | Middleware + layout redirect |
| `/api/webhooks/stripe` | Stripe only (signature verified) | Route handler |
