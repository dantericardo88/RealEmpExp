import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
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
  MapPin,
  UtensilsCrossed,
  Phone,
  CalendarCheck,
  ExternalLink,
  Instagram,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Real Empanada — Authentic Colombian Empanadas | Dine In, Delivery & Catering",
  description:
    "Three generations of family recipes. Dine in at our Steeles Ave location, order delivery via UberEats & SkipTheDishes, book catering for your next event, or subscribe for fresh weekly boxes. Gluten-free. Halal. Made with love.",
  alternates: { canonical: "https://realempanada.com/" },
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
    name: "Michelle T.",
    location: "Toronto",
    text: "Absolutely delicious, flavorful, and fresh. The salsas are super fresh too!",
  },
  {
    name: "James K.",
    location: "Scarborough",
    text: "The cheese was soft and the dough wasn't too dry or too greasy. Perfect every time.",
  },
  {
    name: "Priya D.",
    location: "Mississauga",
    text: "A Colombian uncle brought these empanadas and I haven't stopped thinking about them.",
  },
];

const instagramPhotos = [
  {
    src: "https://realempanada.com/wp-content/uploads/2025/07/Salsa-jars.png",
    alt: "Mama's Signature Salsa jars",
  },
  {
    src: "https://realempanada.com/wp-content/uploads/2025/07/5-POPCYCLE-FLAVOURS.jpg",
    alt: "Tropical paletas — Colombian frozen treats",
  },
  {
    src: "https://realempanada.com/wp-content/uploads/2025/07/empanada-variety-pack.jpg",
    alt: "Empanada variety pack",
  },
  {
    src: "https://realempanada.com/wp-content/uploads/2025/07/chicharron-pork-belly-and-empanada-special.jpg",
    alt: "Chicharrón and empanada special",
  },
];

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

/* ── Page ──────────────────────────────────────────────── */

export default function HomePage() {
  return (
    <div>
      {/* ─── 1. HERO — Split layout with food photo ──────── */}
      <section className="relative overflow-hidden">
        {/* Subtle gold radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(201,151,43,0.08)_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(201,151,43,0.05)_0%,transparent_50%)]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid min-h-[600px] items-center gap-0 lg:grid-cols-2">
            {/* Left — headline + CTAs */}
            <div className="py-24 lg:py-32 lg:pr-12">
              <div className="flex items-center gap-3 mb-6">
                <Image
                  src="/brand/logo-icon-dark.png"
                  alt="Real Empanada Crown"
                  width={48}
                  height={48}
                  className="h-10 w-10"
                  priority
                />
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-500">
                  EAT GOOD &middot; LIVE ROYAL
                </span>
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-warm-950 sm:text-5xl xl:text-6xl">
                Authentic Colombian Empanadas.{" "}
                <span className="text-brand-500">Your Way.</span>
              </h1>
              <p className="mt-6 text-lg leading-8 text-warm-600">
                Three generations of family recipes — hand-crafted fresh daily.
                Dine in, order delivery, book catering, or subscribe for weekly
                boxes delivered to your door.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="#ways-to-order">
                  <Button
                    size="lg"
                    className="bg-brand-500 text-warm-50 hover:bg-brand-400 font-semibold shadow-lg shadow-brand-500/25"
                  >
                    See How to Order
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/menu">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-brand-700 text-brand-400 hover:bg-brand-500/10 hover:text-brand-300"
                  >
                    View Our Menu
                  </Button>
                </Link>
              </div>

              {/* Trust badges */}
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-warm-500">
                <span className="flex items-center gap-1.5">
                  <Wheat className="h-4 w-4 text-brand-500" /> Gluten-Free
                </span>
                <span className="flex items-center gap-1.5">
                  <BadgeCheck className="h-4 w-4 text-brand-500" /> Halal Certified
                </span>
                <span className="flex items-center gap-1.5">
                  <Leaf className="h-4 w-4 text-brand-500" /> Fresh, Never Frozen
                </span>
                <span className="flex items-center gap-1.5">
                  <Heart className="h-4 w-4 text-brand-500" /> Family-Made Since 2019
                </span>
              </div>
            </div>

            {/* Right — food photo */}
            <div className="relative hidden lg:block h-full min-h-[600px]">
              <Image
                src="https://realempanada.com/wp-content/uploads/2020/06/colombian-Empanadas.jpg"
                alt="Fresh Real Empanada — golden, crispy, authentic Colombian"
                fill
                className="object-cover object-center"
                priority
                sizes="50vw"
              />
              {/* Gradient fade on left edge to blend with dark bg */}
              <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-warm-50 to-transparent" />
              {/* Subtle gold overlay tint */}
              <div className="absolute inset-0 bg-gradient-to-t from-warm-50/40 via-transparent to-transparent" />
            </div>
          </div>
        </div>

        {/* Subtle gold divider line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent" />
      </section>

      {/* ─── 2. CREDIBILITY BAR ──────────────────────────── */}
      <section className="bg-warm-200 py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-warm-600">
              As seen at
            </span>
            <span className="text-xs text-warm-400 mx-1">&middot;</span>
            <span className="text-xs font-medium uppercase tracking-widest text-warm-500">Sysco Canada</span>
            <span className="text-xs text-warm-400 mx-1">&middot;</span>
            <span className="text-xs font-medium uppercase tracking-widest text-warm-500">Toronto Blue Jays</span>
            <span className="text-xs text-warm-400 mx-1">&middot;</span>
            <span className="text-xs font-medium uppercase tracking-widest text-warm-500">GTA Farmers Markets</span>
            <span className="text-xs text-warm-400 mx-1">&middot;</span>
            <span className="text-xs font-medium uppercase tracking-widest text-warm-500">St. Catharines Flower &amp; Wine Festival</span>
          </div>
        </div>
      </section>

      {/* ─── 3. WAYS TO ORDER — 4 Business Channels ──────── */}
      <section id="ways-to-order" className="bg-warm-100 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-warm-900">
              Four ways to enjoy Real Empanada
            </h2>
            <p className="mt-3 text-lg text-warm-500">
              However you like your empanadas — we&apos;ve got you covered.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Dine In */}
            <Card className="relative overflow-hidden border-brand-700/50">
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-500" />
              <CardContent className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/15 text-brand-500">
                  <UtensilsCrossed className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-warm-900">Dine In</h3>
                <p className="mt-2 text-sm text-warm-500">
                  Visit our restaurant and enjoy freshly made empanadas on-site. Walk-ins welcome.
                </p>
                <a
                  href="https://maps.app.goo.gl/poDELWKobkaiQC6H9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-500 hover:text-brand-400"
                >
                  <MapPin className="h-4 w-4" />
                  4190 Steeles Ave W, Unit B9
                  <ExternalLink className="h-3 w-3" />
                </a>
              </CardContent>
            </Card>

            {/* Delivery */}
            <Card className="relative overflow-hidden border-brand-700/50">
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-500" />
              <CardContent className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/15 text-brand-500">
                  <Truck className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-warm-900">Delivery</h3>
                <p className="mt-2 text-sm text-warm-500">
                  Order through your favourite delivery app and get empanadas to your door fast.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <a
                    href="https://www.ubereats.com/ca/store/real-empanada"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-500 hover:text-brand-400"
                  >
                    UberEats <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href="https://www.skipthedishes.com/real-empanada"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-500 hover:text-brand-400"
                  >
                    SkipTheDishes <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </CardContent>
            </Card>

            {/* Catering */}
            <Card className="relative overflow-hidden border-brand-700/50">
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-500" />
              <CardContent className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/15 text-brand-500">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-warm-900">Catering</h3>
                <p className="mt-2 text-sm text-warm-500">
                  Corporate events, weddings, parties, festivals — we bring the feast to you. Bulk pricing from $2.25/pc.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Link
                    href="/support"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-500 hover:text-brand-400"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    Request a Quote
                  </Link>
                  <a
                    href="tel:+14165754421"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-500 hover:text-brand-400"
                  >
                    <Phone className="h-4 w-4" />
                    (416) 575-4421
                  </a>
                </div>
              </CardContent>
            </Card>

            {/* Subscription */}
            <Card className="relative overflow-hidden border-brand-500 ring-2 ring-brand-500">
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-500" />
              <div className="absolute -top-0.5 right-3">
                <span className="rounded-b-md bg-brand-500 px-2.5 py-1 text-[10px] font-semibold uppercase text-warm-50">
                  Popular
                </span>
              </div>
              <CardContent className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/15 text-brand-500">
                  <Package className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-warm-900">Subscribe</h3>
                <p className="mt-2 text-sm text-warm-500">
                  Fresh empanadas delivered weekly, biweekly, or monthly. Pick your flavors. Skip or cancel anytime.
                </p>
                <Link
                  href="/signup"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-500 hover:text-brand-400"
                >
                  From $3.00/empanada
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ─── 4. VISIT US — Location & Map ────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-500">
                Our Restaurant
              </p>
              <h2 className="mt-3 text-3xl font-bold text-warm-900">
                Come visit us in person
              </h2>
              <p className="mt-4 text-lg text-warm-600">
                Step into our kitchen and experience empanadas made fresh right in front of you.
                We&apos;re located on Steeles Ave West in Woodbridge — easy to find, hard to forget.
              </p>
              <div className="mt-6 space-y-3">
                <a
                  href="https://maps.app.goo.gl/poDELWKobkaiQC6H9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 group"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-500/15 text-brand-500">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-warm-900 group-hover:text-brand-400 transition-colors">
                      4190 Steeles Ave West, Unit B9
                    </p>
                    <p className="text-sm text-warm-500">Woodbridge, ON &middot; Open on Google Maps</p>
                  </div>
                </a>
                <a href="tel:+14165754421" className="flex items-center gap-3 group">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-500/15 text-brand-500">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-warm-900 group-hover:text-brand-400 transition-colors">
                      (416) 575-4421
                    </p>
                    <p className="text-sm text-warm-500">Call for pickup, catering, or inquiries</p>
                  </div>
                </a>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="https://maps.app.goo.gl/poDELWKobkaiQC6H9"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="bg-brand-500 text-warm-50 hover:bg-brand-400">
                    <MapPin className="mr-2 h-4 w-4" />
                    Get Directions
                  </Button>
                </a>
                <a
                  href="https://www.ubereats.com/ca/store/real-empanada"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" className="border-brand-700 text-brand-400 hover:bg-brand-500/10">
                    Order UberEats
                  </Button>
                </a>
                <a
                  href="https://www.skipthedishes.com/real-empanada"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" className="border-brand-700 text-brand-400 hover:bg-brand-500/10">
                    Order SkipTheDishes
                  </Button>
                </a>
              </div>
            </div>
            {/* Map embed */}
            <div className="overflow-hidden rounded-2xl border border-warm-200">
              <iframe
                title="Real Empanada Location"
                src="https://maps.google.com/maps?q=4190+Steeles+Ave+West,+Unit+B9,+Woodbridge,+ON+L4L+3S8,+Canada&t=&z=16&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="400"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── 5. PROBLEM / STAKES ─────────────────────────── */}
      <section className="bg-warm-100 py-20">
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
            <div className="rounded-2xl border border-warm-200 bg-warm-200 p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ember-500/15 text-ember-500">
                <Clock className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-warm-900">No time to cook</h3>
              <p className="mt-2 text-sm text-warm-500">
                Between work, kids, and life, spending an hour in the kitchen feels like a
                luxury you can&apos;t afford.
              </p>
            </div>
            <div className="rounded-2xl border border-warm-200 bg-warm-200 p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ember-500/15 text-ember-500">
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
            <div className="rounded-2xl border border-warm-200 bg-warm-200 p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ember-500/15 text-ember-500">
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

      {/* ─── 6. GUIDE — Founder story with real photo ────── */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-500">
                We get it
              </p>
              <h2 className="mt-3 text-3xl font-bold text-warm-900">
                We started in a family kitchen, too.
              </h2>
              <p className="mt-4 text-lg text-warm-600">
                Richard Porras grew up making empanadas at his parents&apos; restaurant —
                Motivos — in Toronto. At age 13, he combined two competing chefs&apos; family
                recipes into something so good that customers started calling them
                &ldquo;Richard&apos;s Super Empanada.&rdquo;
              </p>
              <p className="mt-3 text-warm-500">
                In 2019, Richard introduced his family recipe to the GTA farmers market
                circuit, and the response was immediate — lineups grew week after week.
                Encouraged by friends, family, and loyal customers asking for more, he
                eventually left corporate life to dedicate himself to the craft full-time.
                Today, while parts of our production have been modernized to help us serve
                more people, every empanada is still made with the same care, family
                recipe, and commitment to quality that have been passed down and perfected
                over three generations.
              </p>
              <div className="mt-8 flex flex-wrap gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-brand-500">3</div>
                  <div className="text-xs text-warm-500">Generations</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-brand-500">5,000+</div>
                  <div className="text-xs text-warm-500">Happy Customers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-brand-500">4.7★</div>
                  <div className="text-xs text-warm-500">on Google</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-brand-500">2017</div>
                  <div className="text-xs text-warm-500">Founded</div>
                </div>
              </div>
            </div>
            {/* Real storefront photo */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-warm-200">
              <Image
                src="/brand/storefront.jpg"
                alt="Real Empanada storefront on Steeles Ave West — Woodbridge, ON"
                fill
                className="object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              {/* Caption overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-6 py-4">
                <p className="text-sm font-semibold text-warm-50">Richard Porras</p>
                <p className="text-xs text-brand-400">Founder &amp; Head Chef — Real Empanada</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 7. SUBSCRIPTION — How It Works ──────────────── */}
      <section id="subscribe" className="bg-warm-100 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-500">
              Subscription
            </p>
            <h2 className="mt-2 text-3xl font-bold text-warm-900">
              Fresh empanadas delivered — 3 simple steps
            </h2>
            <p className="mt-3 text-lg text-warm-500">
              No cooking. No cleanup. Just incredible empanadas at your door.
            </p>
          </div>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <div key={i} className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-500">
                  <step.icon className="h-8 w-8" />
                </div>
                <div className="mt-2 flex items-center justify-center">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-warm-50">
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

      {/* ─── 8. VALUE STACK / FEATURES ───────────────────── */}
      <section className="py-20">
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
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-500">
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

      {/* ─── 9. TESTIMONIALS ─────────────────────────────── */}
      <section className="bg-warm-100 py-20">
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
                  <Quote className="h-8 w-8 text-brand-600" />
                  <p className="mt-4 text-warm-700">{t.text}</p>
                  <div className="mt-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/20 text-brand-400 text-sm font-bold">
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

      {/* ─── 10. INSTAGRAM GALLERY ───────────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 text-brand-500">
              <Instagram className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-widest">
                @realempanadaco on Instagram
              </span>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-warm-900">
              Follow the Royal Kitchen
            </h2>
            <p className="mt-3 text-warm-500">
              Behind-the-scenes, new flavors, market days, and more.
            </p>
          </div>

          <a
            href="https://www.instagram.com/realempanadaco/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 block"
          >
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
              {instagramPhotos.map((photo, i) => (
                <div
                  key={i}
                  className="aspect-square overflow-hidden rounded-xl border border-warm-200"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={400}
                    height={400}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                </div>
              ))}
            </div>
          </a>

          <div className="mt-8 text-center">
            <a
              href="https://www.instagram.com/realempanadaco/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="outline"
                className="border-brand-700 text-brand-400 hover:bg-brand-500/10"
              >
                <Instagram className="mr-2 h-4 w-4" />
                Follow Us on Instagram
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* ─── 11. PLANS / PACKAGES ────────────────────────── */}
      <section id="plans" className="bg-warm-100 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-500">
              Subscription Plans
            </p>
            <h2 className="mt-2 text-3xl font-bold text-warm-900">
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
                    <span className="rounded-full bg-brand-500 px-4 py-1 text-xs font-semibold text-warm-50">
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
                    <span className="text-sm text-warm-500">/delivery</span>
                  </div>
                  <p className="mt-2 text-sm text-warm-500">
                    {formatPrice(plan.perItem)} per empanada
                  </p>
                  <div className="mt-2 text-sm font-medium text-brand-500">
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

          {/* Catering callout */}
          <div className="mt-12 rounded-2xl border border-brand-800 bg-brand-950 p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-500/15 text-brand-500">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-warm-900">
              Catering, wholesale, or corporate orders?
            </h3>
            <p className="mt-2 text-sm text-warm-600">
              From office lunches to wedding midnight feasts and festival concessions — we
              offer bulk pricing starting at $2.25/empanada for 100+ units.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link href="/support">
                <Button variant="outline" className="border-brand-700 text-brand-400 hover:bg-brand-500/10">
                  Request a Quote
                </Button>
              </Link>
              <a href="tel:+14165754421">
                <Button variant="outline" className="border-brand-700 text-brand-400 hover:bg-brand-500/10">
                  <Phone className="mr-2 h-4 w-4" />
                  Call Us
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 12. FINAL CTA — Gold gradient ───────────────── */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <Image
            src="/brand/logo-icon-light.png"
            alt="Real Empanada"
            width={80}
            height={80}
            className="mx-auto h-16 w-16"
          />
          <h2 className="mt-4 text-3xl font-bold text-warm-950 sm:text-4xl">
            Your family deserves better than boring takeout.
          </h2>
          <p className="mt-4 text-lg text-brand-950">
            Dine in, order delivery, book catering, or subscribe. Three generations of family
            recipe. Zero stress.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/signup">
              <Button
                size="lg"
                className="bg-warm-50 text-brand-500 hover:bg-warm-100 font-semibold shadow-lg shadow-black/25"
              >
                Start Your Subscription
              </Button>
            </Link>
            <a
              href="https://maps.app.goo.gl/poDELWKobkaiQC6H9"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                size="lg"
                variant="outline"
                className="border-warm-50/30 text-warm-50 hover:bg-warm-50/10"
              >
                <MapPin className="mr-2 h-4 w-4" />
                Visit Our Restaurant
              </Button>
            </a>
          </div>
          <p className="mt-6 text-sm text-brand-900">
            4190 Steeles Ave West, Unit B9 &middot; Woodbridge, ON &middot; (416) 575-4421
          </p>
        </div>
      </section>

      {/* ─── 13. LEAD MAGNET — Transitional CTA ─────────── */}
      <section className="bg-warm-100 py-16">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <LeadMagnet />
        </div>
      </section>

      {/* ─── 14. TRANSFORMATION / ABOUT ──────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-warm-900">
              From mealtime stress to &ldquo;what&apos;s for dinner?&rdquo; excitement
            </h2>
            <p className="mt-4 text-lg text-warm-600">
              Whether you walk into our restaurant, order through UberEats, book us for catering,
              or get a weekly subscription box — every empanada is hand-crafted with the same
              three-generation family recipe. Naturally gluten-free, halal certified, and made
              with locally sourced ingredients. That&apos;s our promise.
            </p>
            <Link href="/about" className="mt-8 inline-block">
              <Button variant="outline" size="lg" className="border-brand-700 text-brand-400 hover:bg-brand-500/10">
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
