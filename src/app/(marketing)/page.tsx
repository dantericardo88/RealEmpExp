import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LeadMagnet } from "@/components/marketing/lead-magnet";
import {
  Package,
  Truck,
  Clock,
  Shield,
  Star,
  ChefHat,
  Flame,
  Heart,
  Users,
  Quote,
  Wheat,
  BadgeCheck,
  Leaf,
  ArrowRight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Authentic Colombian Empanadas Delivered Fresh",
  description:
    "Skip the cooking without skipping the quality. Hand-crafted Colombian empanadas — gluten-free, halal, made with three generations of family recipes. Delivered fresh across the GTA. Plans from $2.22/empanada.",
};

/* ── Data ─────────────────────────────────────────────── */

const plans = [
  { size: 12, label: "Starter", price: 3599, perItem: 300, description: "Perfect for 1-2 people" },
  { size: 24, label: "Family", price: 5999, perItem: 250, description: "Great for families", popular: true },
  { size: 36, label: "Party", price: 7999, perItem: 222, description: "Stock up & share" },
];

const steps = [
  {
    icon: Package,
    title: "Pick Your Plan",
    desc: "Choose 12, 24, or 36 empanadas per delivery. Weekly, biweekly, or monthly — whatever fits your life.",
  },
  {
    icon: ChefHat,
    title: "Choose Your Flavors",
    desc: "Browse our rotating menu of beef, chicken, cheese, vegetarian, and seasonal specials. Or let Chef's Picks surprise you.",
  },
  {
    icon: Truck,
    title: "We Deliver Fresh",
    desc: "Your empanadas arrive at your door. Heat, eat, and enjoy restaurant-quality in minutes.",
  },
];

const valueProps = [
  { icon: Wheat, title: "100% Gluten-Free", desc: "Made with corn masa — naturally gluten-free, never an afterthought." },
  { icon: BadgeCheck, title: "Halal Certified", desc: "Every ingredient meets halal standards. No exceptions." },
  { icon: Leaf, title: "Fresh, Never Frozen", desc: "Hand-crafted with locally sourced ingredients. No preservatives, no shortcuts." },
  { icon: Clock, title: "Skip or Pause Anytime", desc: "No commitments. Skip a week, pause your plan, or cancel with one click." },
  { icon: Shield, title: "Allergen Safe", desc: "Set your dietary preferences and exclusions. We track every ingredient." },
  { icon: Star, title: "Chef's Picks", desc: "Short on time? We'll auto-fill your box based on your taste profile." },
];

const testimonials = [
  {
    name: "Sarah M.",
    location: "Toronto",
    text: "These are the best empanadas I've ever had outside of Colombia. My kids ask for them every week now.",
  },
  {
    name: "James K.",
    location: "Scarborough",
    text: "I used to spend $50+ on takeout every Friday. Now we heat up Real Empanada and the whole family is happier — and we save money.",
  },
  {
    name: "Priya D.",
    location: "Mississauga",
    text: "Finally a subscription service that actually respects dietary restrictions. The gluten-free and halal options mean everyone at our table can eat together.",
  },
];

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

/* ── Page ──────────────────────────────────────────────── */

export default function HomePage() {
  return (
    <div>
      {/* ─── 1. HERO — One-liner + Primary CTA ─────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-200">
              Toronto&apos;s Favourite Empanadas
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-6xl">
              Skip the cooking. Never skip the quality.
            </h1>
            <p className="mt-6 text-lg leading-8 text-brand-100">
              Authentic Colombian empanadas — hand-crafted with three generations of family
              recipes — delivered fresh to your door so every meal feels like a celebration.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/signup">
                <Button
                  size="lg"
                  className="bg-white text-brand-700 hover:bg-brand-50 font-semibold shadow-lg"
                >
                  Start Your Subscription
                </Button>
              </Link>
              <Link href="/menu">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10"
                >
                  See This Week&apos;s Menu
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>

            {/* Trust badges */}
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-brand-200">
              <span className="flex items-center gap-1.5">
                <Wheat className="h-4 w-4" /> Gluten-Free
              </span>
              <span className="flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4" /> Halal Certified
              </span>
              <span className="flex items-center gap-1.5">
                <Leaf className="h-4 w-4" /> Fresh, Never Frozen
              </span>
              <span className="flex items-center gap-1.5">
                <Heart className="h-4 w-4" /> Family-Made Since 2019
              </span>
            </div>
          </div>
        </div>
        <div className="absolute -bottom-1 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0 60L1440 60L1440 0C1440 0 1080 60 720 60C360 60 0 0 0 0L0 60Z"
              className="fill-warm-50"
            />
          </svg>
        </div>
      </section>

      {/* ─── 2. PROBLEM / STAKES ──────────────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-warm-900">
              Great food shouldn&apos;t be this hard.
            </h2>
            <p className="mt-4 text-lg text-warm-600">
              You love feeding your family well, but life keeps getting in the way.
            </p>
          </div>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            <div className="rounded-2xl border border-warm-200 bg-white p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                <Clock className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-warm-900">No time to cook</h3>
              <p className="mt-2 text-sm text-warm-500">
                Between work, kids, and life, spending an hour in the kitchen feels like a
                luxury you can&apos;t afford.
              </p>
            </div>
            <div className="rounded-2xl border border-warm-200 bg-white p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                <Flame className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-warm-900">
                Takeout guilt
              </h3>
              <p className="mt-2 text-sm text-warm-500">
                You&apos;re spending $50+ per order on delivery apps, and the food is never as
                good as it should be for the price.
              </p>
            </div>
            <div className="rounded-2xl border border-warm-200 bg-white p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                <Heart className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-warm-900">
                Same boring meals
              </h3>
              <p className="mt-2 text-sm text-warm-500">
                You want to serve something your family gets excited about — not the same
                rotation of pasta and pizza every week.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 3. GUIDE — Empathy + Authority ───────────────── */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-600">
                We get it
              </p>
              <h2 className="mt-3 text-3xl font-bold text-warm-900">
                We started in a family kitchen, too.
              </h2>
              <p className="mt-4 text-lg text-warm-600">
                Richard Porras grew up making empanadas at his parents&apos; restaurant in
                Toronto. At 13, he combined two competing chefs&apos; family recipes into
                what customers called &ldquo;the best empanadas they&apos;d ever eaten.&rdquo;
              </p>
              <p className="mt-3 text-warm-500">
                After years of friends and customers begging for more, Richard left corporate
                life to dedicate himself to his craft full-time. Today, every empanada is
                still made by hand with the same family recipe — perfected over three
                generations.
              </p>
              <div className="mt-8 flex flex-wrap gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-brand-600">3</div>
                  <div className="text-xs text-warm-500">Generations</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-brand-600">5,000+</div>
                  <div className="text-xs text-warm-500">Happy Customers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-brand-600">4.8</div>
                  <div className="text-xs text-warm-500">Average Rating</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-brand-600">2019</div>
                  <div className="text-xs text-warm-500">Founded</div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <div className="relative aspect-square w-full max-w-md overflow-hidden rounded-3xl bg-gradient-to-br from-brand-100 to-brand-200">
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-600 text-white text-3xl font-bold">
                    R
                  </div>
                  <p className="mt-4 text-lg font-semibold text-brand-800">
                    Richard Porras
                  </p>
                  <p className="text-sm text-brand-600">Founder & Head Chef</p>
                  <p className="mt-4 text-sm italic text-brand-700">
                    &ldquo;I want every family to experience the empanadas I grew up
                    making — the real deal.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 4. PLAN — 3 Simple Steps ─────────────────────── */}
      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-warm-900">
              Dinner handled in 3 steps
            </h2>
            <p className="mt-3 text-lg text-warm-500">
              No cooking. No cleanup. Just incredible empanadas.
            </p>
          </div>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <div key={i} className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
                  <step.icon className="h-8 w-8" />
                </div>
                <div className="mt-2 flex items-center justify-center">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-warm-900">{step.title}</h3>
                <p className="mt-2 text-sm text-warm-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 5. VALUE STACK / FEATURES ────────────────────── */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-warm-900">
              What makes Real Empanada different
            </h2>
            <p className="mt-3 text-lg text-warm-500">
              We handle the details so you can enjoy the moment.
            </p>
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {valueProps.map((v, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                  <v.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-warm-900">{v.title}</h3>
                  <p className="mt-1 text-sm text-warm-500">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 6. TESTIMONIALS ──────────────────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-warm-900">
              Loved by families across the GTA
            </h2>
          </div>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <Card key={i} className="relative">
                <CardContent className="p-6">
                  <Quote className="h-8 w-8 text-brand-200" />
                  <p className="mt-4 text-warm-700">{t.text}</p>
                  <div className="mt-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-sm font-bold">
                      {t.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-warm-900">{t.name}</p>
                      <p className="text-xs text-warm-500">{t.location}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 7. PLANS / PACKAGES ──────────────────────────── */}
      <section id="plans" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-warm-900">
              Pick the plan that fits your appetite
            </h2>
            <p className="mt-3 text-lg text-warm-500">
              All plans include free delivery in supported zones. No commitments — pause
              or cancel anytime.
            </p>
          </div>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {plans.map((plan) => (
              <Card
                key={plan.size}
                className={`relative ${plan.popular ? "border-brand-500 ring-2 ring-brand-500" : ""}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-brand-600 px-4 py-1 text-xs font-semibold text-white">
                      Most Popular
                    </span>
                  </div>
                )}
                <CardContent className="p-8 text-center">
                  <h3 className="text-xl font-bold text-warm-900">{plan.label}</h3>
                  <p className="mt-1 text-sm text-warm-500">{plan.description}</p>
                  <div className="mt-6">
                    <span className="text-4xl font-bold text-warm-900">
                      {formatPrice(plan.price)}
                    </span>
                    <span className="text-sm text-warm-400">/delivery</span>
                  </div>
                  <p className="mt-2 text-sm text-warm-500">
                    {formatPrice(plan.perItem)} per empanada
                  </p>
                  <div className="mt-2 text-sm font-medium text-brand-600">
                    {plan.size} empanadas
                  </div>
                  <Link href="/signup" className="mt-6 block">
                    <Button
                      className="w-full"
                      variant={plan.popular ? "default" : "outline"}
                    >
                      Get Started
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* B2B callout */}
          <div className="mt-12 rounded-2xl border border-brand-200 bg-brand-50 p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-600">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-warm-900">
              Catering, wholesale, or corporate orders?
            </h3>
            <p className="mt-2 text-sm text-warm-600">
              From office lunches to wedding midnight feasts and festival concessions — we
              offer bulk pricing starting at $2.25/empanada for 100+ units.
            </p>
            <Link href="/support" className="mt-4 inline-block">
              <Button variant="outline" className="border-brand-300 text-brand-700">
                Contact Us for Bulk Pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 8. EXPLANATORY PARAGRAPH ─────────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-warm-900">
            How it really works
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-warm-600">
            Every week, our kitchen prepares a fresh rotating menu of authentic Colombian
            empanadas — beef, chicken, cheese, vegetarian, and seasonal specials. You pick
            your favorites (or let Chef&apos;s Picks do it for you), and we deliver them
            fresh to your door across the GTA. Pop them in the oven for 12 minutes, pair
            with one of our four Mama&apos;s Signature Salsas, and dinner is served. Every
            empanada is naturally gluten-free, halal certified, and made with locally
            sourced ingredients. No contracts, no commitments — skip a week, pause, or
            cancel anytime with one click.
          </p>
        </div>
      </section>

      {/* ─── 9. FINAL CTA ─────────────────────────────────── */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Your family deserves better than boring takeout.
          </h2>
          <p className="mt-4 text-lg text-brand-100">
            Join thousands of empanada lovers across the GTA. Three generations of family
            recipe. One subscription. Zero stress.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/signup">
              <Button
                size="lg"
                className="bg-white text-brand-700 hover:bg-brand-50 font-semibold shadow-lg"
              >
                Start Your Subscription
              </Button>
            </Link>
            <Link href="/menu">
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10"
              >
                Browse the Menu First
              </Button>
            </Link>
          </div>
          <p className="mt-6 text-sm text-brand-200">
            No commitments. Skip, pause, or cancel anytime.
          </p>
        </div>
      </section>

      {/* ─── 9b. LEAD MAGNET — Transitional CTA ─────────── */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <LeadMagnet />
        </div>
      </section>

      {/* ─── 10. TRANSFORMATION / ABOUT ───────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-warm-900">
              From mealtime stress to &ldquo;what&apos;s for dinner?&rdquo; excitement
            </h2>
            <p className="mt-4 text-lg text-warm-600">
              Imagine opening your door to a box of hand-crafted empanadas — authentic
              Colombian flavors your family has never tasted before. No cooking. No
              cleanup. Just the kind of food that brings everyone to the table.
            </p>
            <p className="mt-4 text-warm-500">
              That&apos;s what happens when you let a three-generation family recipe do the
              work. You get to be the hero who serves incredible food — without the stress.
            </p>
            <Link href="/about" className="mt-8 inline-block">
              <Button variant="outline" size="lg">
                Read Our Full Story
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
