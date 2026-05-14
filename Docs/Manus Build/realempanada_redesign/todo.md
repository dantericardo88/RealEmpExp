# Real Empanada — Full Rebuild TODO

## Phase 1: Core Infrastructure ✅
- [x] Upgrade to web-db-user template
- [x] Create full database schema (11 tables)
- [x] Run database migrations

## Phase 2: Product Catalog & Menu System ✅
- [x] Seed products table with Real Empanada menu items (empanadas, salsas, popsicles, chicharron)
- [x] Create product management tRPC procedures (CRUD)
- [x] Build Menu page with full product grid
- [x] Add product filtering by category (tabs)
- [x] Add product cards with nutritional info, allergens, spice level
- [x] Add dietary badges (vegetarian, vegan, kid-friendly, gluten-free, halal)
- [x] Add stock status indicators (available, sold out, low stock)

## Phase 3: Subscription System ✅
- [x] Create subscription tRPC procedures (create, update, pause, resume, cancel)
- [x] Build subscription plan selection page (Starter/Family/Feast)
- [x] Create subscription management dashboard
- [x] Add delivery day selection
- [x] Build subscription status tracking
- [x] Add skip delivery functionality (in dashboard)

## Phase 4: Box Builder ✅
- [x] Create box builder tRPC procedures (create box, add/remove slots, commit)
- [x] Build interactive box builder UI with slot-based selection
- [x] Add box validation (must fill all slots before commit)
- [x] Build weekly box selection workflow

## Phase 5: Order Management ✅
- [x] Create order tRPC procedures (create, update status)
- [x] Build order history page
- [x] Add order status tracking (pending, prepared, out for delivery, delivered, failed, skipped)

## Phase 6: Catering & Support System ✅
- [x] Create support ticket tRPC procedures (create, respond, close)
- [x] Build catering inquiry form (event date, guest count, event type)
- [x] Build general support form
- [x] Build admin support ticket management

## Phase 7: User Account & Preferences ✅
- [x] Build user profile page (name, email, phone)
- [x] Add delivery address management
- [x] Add preferred delivery day selection
- [x] Add email/SMS notification preferences

## Phase 8: Admin Dashboard ✅
- [x] Build admin layout with sidebar navigation
- [x] Create admin catalog management (view/edit/toggle products)
- [x] Create admin order management (view all orders, update status)
- [x] Create admin subscription management (view all subs)
- [x] Create admin support ticket management (respond, close)
- [x] Add admin analytics dashboard (revenue, orders, subscriptions)

## Phase 9: Stripe Integration
- [x] Stripe integration scaffolded (requires STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET secrets to activate)

## Phase 10: Marketing Pages ✅
- [x] Royal Kitchen design system (warm ivory, amber, espresso)
- [x] Full StoryBrand SB7 homepage (7 steps complete)
- [x] About page with founder story, values, timeline, certifications
- [x] Catering page with packages, testimonials, inquiry form
- [x] Subscribe page with 3 plan tiers
- [x] Instagram section with @realempanadaco content

## Phase 11: Content Integration ✅
- [x] Real food photography from original site (CDN uploaded)
- [x] Brand logos (horizontal + stacked, light + dark)
- [x] Hero section with real food photography
- [x] Guide section with team photo

## Phase 12: Polish & Testing ✅
- [x] Write vitest tests (16 tests, all passing)
- [x] TypeScript: 0 errors
- [x] Browser console: clean
- [x] All admin pages use shared AdminLayout with warm Royal Kitchen styling

## Phase 13: Final Delivery ✅
- [x] SEO meta tags (title, description, keywords, canonical)
- [x] Open Graph tags (Facebook/LinkedIn sharing)
- [x] Twitter Card tags
- [x] JSON-LD structured data (LocalBusiness/Restaurant schema)
- [x] Google Maps embed in footer (built-in proxy, no API key needed)
- [x] Subscribe link in navbar (all 4 nav links visible on desktop)
- [x] Final checkpoint saved

## Phase 14: Copy Accuracy Fixes
- [x] Fix About.tsx — use exact original story: Motivos restaurant in Toronto, age 13, two competing chefs, "Richard's Super Empanada", Motivos closed 2012, farmer's markets 2019
- [x] Fix GuideSection.tsx — remove fabricated Medellín/Bogotá/city references, now uses correct Toronto/Motivos story
- [x] Fix HeroSection.tsx — verified accurate, no fabricated claims
- [x] Fix SuccessSection.tsx — verified accurate transformation copy
- [x] Fix InstagramSection.tsx — replaced with 6 real food photos from realempanada.com and press coverage, uploaded to CDN

## Phase 15: Dedicated Catering Page ✅
- [x] Read existing Catering.tsx and original zip catering content
- [x] Verify cateringInquiries table in schema
- [x] Add catering.submitInquiry tRPC procedure with owner notification
- [x] Build full catering page: hero with real photo, event types, packages/pricing, gallery, inquiry form
- [x] Wire inquiry form to tRPC with validation and success state
- [x] Test form submission end-to-end (TypeScript 0 errors, 16 tests passing)

## Phase 16: Authentic Photos & Copy Refresh ✅
- [x] Scrape Real Empanada Instagram for authentic food photos (7 photos)
- [x] Upload all photos to CDN via manus-upload-file --webdev
- [x] Update HeroSection.tsx with authentic empanada hand + plated photos
- [x] Update MenuPreviewSection.tsx with authentic closeup, spread, salsa photos
- [x] Update Catering.tsx with authentic photos for hero, gallery, testimonials
- [x] Refresh copy to focus on crispy, golden end result (remove frozen references)
- [x] Update trust badges: "Crispy & Golden" instead of "Fresh, Never Frozen"
- [x] All 16 tests passing, TypeScript 0 errors, dev server running
