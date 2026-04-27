# Real Empanada Web Architecture

## Overview

This repository is a full-stack Next.js App Router monolith for Real Empanada's public website, customer subscription experience, and admin operations console.

Core stack:

- Next.js 16 + React 19
- TypeScript with strict mode
- Tailwind CSS v4
- Supabase for auth, Postgres, storage, and RLS
- Stripe for subscription billing
- Vitest + Testing Library for unit/component tests

The app is organized around business flows rather than technical layers alone:

- Marketing and acquisition
- Auth and profile bootstrap
- Subscription setup
- Box composition
- Delivery and account management
- Admin and operations
- Billing, support, and audit logging

## System Diagram

```mermaid
flowchart TB
    user[Customer]
    admin[Admin / Ops]

    subgraph next[Next.js 16 App Router]
        middleware[Middleware / auth gate]
        marketing[Marketing routes\nsrc/app/(marketing)]
        auth[Auth routes\nsrc/app/(auth)]
        dashboard[Customer routes\nsrc/app/(dashboard)]
        adminui[Admin routes\nsrc/app/admin]
        actions[Server actions\nsrc/app/actions]
        api[API routes\nsrc/app/api]
        components[Shared + feature components\nsrc/components]
    end

    subgraph supabase[Supabase]
        sbauth[Auth]
        db[(Postgres)]
        storage[Storage]
        rls[RLS policies]
    end

    subgraph stripe[Stripe]
        checkout[Checkout]
        portal[Billing portal]
        webhooks[Webhook events]
    end

    audit[audit_events]

    user --> marketing
    user --> auth
    user --> dashboard
    admin --> adminui

    middleware --> sbauth
    marketing --> components
    auth --> components
    dashboard --> components
    adminui --> components

    marketing --> actions
    auth --> actions
    dashboard --> actions
    adminui --> actions

    actions --> db
    actions --> storage
    actions --> checkout
    actions --> portal
    api --> webhooks
    webhooks --> db

    db --> rls
    sbauth --> rls

    actions --> audit
    api --> audit
```

## Runtime Shape

### 1. Route groups define the application surfaces

- `src/app/(marketing)`: public pages like home, menu, about, catering, privacy, and terms
- `src/app/(auth)`: login and signup
- `src/app/(dashboard)`: authenticated customer experience
- `src/app/admin`: admin and ops console

Each surface has its own layout while sharing the root shell in `src/app/layout.tsx`.

### 2. Reads mostly happen in server components

Pages and layouts fetch data directly from Supabase using the server client in `src/lib/supabase/server.ts`.

Examples:

- Marketing and dashboard layouts fetch the current user to personalize navigation
- Dashboard pages query subscriptions, orders, and credits directly
- The menu page loads the published menu window and falls back to a static catalog when needed

### 3. Writes happen through server actions

Most mutations are centralized under `src/app/actions`:

- `auth.ts`: user bootstrap
- `subscription.ts`: plan drafts and subscription lifecycle
- `checkout.ts`: Stripe checkout session creation
- `box.ts`: box building and commit flow
- `billing.ts`: Stripe billing portal session
- `support.ts`: tickets, profile, preferences, referrals
- `admin.ts`: catalog, menu windows, promotions, order/support/subscription admin actions
- `marketing.ts`: lead capture

### 4. API routes are intentionally small

- `src/app/api/auth/signout/route.ts`: signout endpoint
- `src/app/api/webhooks/stripe/route.ts`: Stripe webhook reconciliation

The webhook is important because Stripe is not the primary source of truth. Billing events are written back into Supabase so the app keeps its state in one main database.

## Core Business Flow

```mermaid
flowchart LR
    menu[Published menu]
    draft[Plan draft]
    sub[Local subscription\nstatus=pending]
    stripe[Stripe checkout]
    hook[Stripe webhook]
    active[Subscription active]
    box[Box selection]
    order[Orders and deliveries]
    pay[Payments and credits]
    support[Support tickets]
    audit[audit_events]

    menu --> draft
    draft --> sub
    sub --> stripe
    stripe --> hook
    hook --> active
    active --> box
    box --> order
    order --> pay
    order --> support

    draft --> audit
    sub --> audit
    stripe --> audit
    hook --> audit
    box --> audit
    order --> audit
    support --> audit
```

## Data and Integration Boundaries

### Supabase

Supabase is the system of record for:

- profiles and roles
- products and menu windows
- plan drafts and box selections
- subscriptions and orders
- payments and credits
- user preferences
- referrals and promotions
- support tickets
- audit events

Schema and policies live under `supabase/migrations`.

### Stripe

Stripe is used for:

- subscription checkout session creation
- customer billing portal access
- asynchronous billing lifecycle updates via webhooks

### Audit trail

`src/lib/events/emit.ts` creates a canonical event envelope and writes it to `audit_events`. This gives the app a lightweight domain-event log without introducing a separate event bus.

## Repository Responsibility Map

- `src/app`: route tree, layouts, pages, API routes, server actions
- `src/components/ui`: generic UI primitives
- `src/components/*`: feature UI for menu, account, billing, admin, marketing, and layout
- `src/lib/supabase`: auth/session/database adapters
- `src/lib/stripe`: billing adapters
- `src/lib/events`: audit event creation
- `src/lib/utils`: formatting, IDs, and small shared helpers
- `src/types`: domain and event types
- `supabase`: schema, RLS policies, seed data, storage setup
- `scripts`: local operational scripts such as product loading

## Architectural Strengths

- Clear separation between marketing, customer, auth, and admin surfaces
- Server-first data loading keeps most reads simple and secure
- Server actions provide a clean mutation boundary
- Supabase RLS gives strong ownership and role-based access patterns
- Domain tables line up well with the product workflow
- Audit events provide traceability across billing and user actions

## Current Notes

- `src/middleware.ts` works today, but Next.js 16 warns that the `middleware` convention is deprecated in favor of `proxy`
- Some business logic still lives directly in pages and action files; if complexity grows further, the next step would be to introduce a dedicated service/domain layer
