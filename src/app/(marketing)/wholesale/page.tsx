import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BadgeCheck, Wheat, Package, Phone, Mail, Truck, Star, UtensilsCrossed, Building2, ShoppingBag } from "lucide-react";

export const metadata: Metadata = {
  title: "Wholesale Empanadas for Restaurants & Bars | Real Empanada Toronto",
  description:
    "Wholesale empanadas for restaurants, bars, food service, and grocery in Toronto and the GTA. Bulk pricing from $2.25/empanada. Sysco Canada partner. Halal certified, gluten-free.",
  keywords: [
    "wholesale empanadas restaurant Toronto",
    "bulk empanadas food service GTA",
    "empanada supplier Toronto",
    "restaurant empanada supplier GTA",
    "wholesale Colombian food Toronto",
    "food service empanadas Ontario",
    "Sysco empanada Toronto",
    "bulk empanadas halal gluten-free",
  ],
  alternates: { canonical: "https://realempanada.com/wholesale" },
};

const tiers = [
  { qty: "20–49 units", price: "$2.75 / ea", note: "Perfect for weekly specials" },
  { qty: "50–99 units", price: "$2.50 / ea", note: "Bar & restaurant staple" },
  { qty: "100–499 units", price: "$2.25 / ea", note: "High-volume accounts" },
  { qty: "500+ units", price: "Custom pricing", note: "Call for a dedicated quote" },
];

const partners = [
  { icon: Building2, label: "Restaurants & Bars", desc: "Add premium empanadas to your menu or bar snack list with consistent quality and flexible order sizes." },
  { icon: UtensilsCrossed, label: "Food Halls & Events", desc: "Stand-out concession item for festivals, food halls, pop-ups, and corporate hospitality." },
  { icon: ShoppingBag, label: "Grocery & Retail", desc: "Frozen packs and fresh batches for specialty grocery, convenience, and natural food stores." },
];

const reasons = [
  { icon: Star, text: "Sysco Canada supplier — commercial-grade quality and reliability" },
  { icon: Star, text: "Served at Toronto Blue Jays events" },
  { icon: BadgeCheck, text: "Halal certified — meets dietary requirements for diverse clientele" },
  { icon: Wheat, text: "100% gluten-free corn masa — no wheat, allergy-friendly menu addition" },
  { icon: Package, text: "Fresh, never frozen — made daily at our Woodbridge kitchen" },
  { icon: Truck, text: "GTA delivery and in-person pickup available" },
];

export default function WholesalePage() {
  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="bg-warm-900 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
            For Restaurants, Bars & Food Service
          </p>
          <h1 className="mt-4 text-4xl font-bold text-warm-50 sm:text-5xl">
            Premium Empanadas for Your Menu
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-warm-300">
            Authentic Colombian empanadas — halal certified, gluten-free, made fresh daily.
            Trusted by Sysco Canada and served at Toronto Blue Jays events.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-900/40 px-4 py-1.5 text-sm font-medium text-brand-300 border border-brand-800">
              <BadgeCheck className="h-4 w-4" /> Halal Certified
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-900/40 px-4 py-1.5 text-sm font-medium text-brand-300 border border-brand-800">
              <Wheat className="h-4 w-4" /> 100% Gluten-Free
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-900/40 px-4 py-1.5 text-sm font-medium text-brand-300 border border-brand-800">
              <Package className="h-4 w-4" /> Fresh, Never Frozen
            </span>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/catering">
              <Button size="lg" className="bg-brand-500 text-warm-950 hover:bg-brand-400 font-semibold">
                Request Wholesale Account
              </Button>
            </Link>
            <a href="tel:+14165754421">
              <Button size="lg" variant="outline" className="border-warm-600 text-warm-200 hover:border-brand-400 hover:text-brand-400">
                <Phone className="h-4 w-4" /> (416) 575-4421
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* ── Who It's For ─────────────────────────────────── */}
      <section className="py-16 bg-warm-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-warm-900">Who We Supply</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-warm-500">
            From neighbourhood bars to national food service accounts — our empanadas fit every format.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {partners.map((p) => (
              <Card key={p.label}>
                <CardContent className="p-6">
                  <p.icon className="h-8 w-8 text-brand-500" />
                  <h3 className="mt-3 text-lg font-semibold text-warm-900">{p.label}</h3>
                  <p className="mt-2 text-sm text-warm-500 leading-relaxed">{p.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────── */}
      <section className="py-16 bg-warm-100 border-y border-warm-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-warm-900">Wholesale Pricing</h2>
          <p className="mt-2 text-center text-warm-500">Per-unit pricing drops as volume increases.</p>
          <div className="mt-8 overflow-hidden rounded-xl border border-warm-300 bg-warm-50">
            {tiers.map((t, i) => (
              <div
                key={t.qty}
                className={`flex items-center justify-between px-6 py-4 ${i < tiers.length - 1 ? "border-b border-warm-200" : ""}`}
              >
                <div>
                  <p className="font-semibold text-warm-900">{t.qty}</p>
                  <p className="text-sm text-warm-500">{t.note}</p>
                </div>
                <p className="text-lg font-bold text-brand-600">{t.price}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-sm text-warm-400">
            All pricing is per empanada. Minimum order 20 units. Mix-and-match flavours available.
          </p>
        </div>
      </section>

      {/* ── Why Real Empanada ────────────────────────────── */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-500">
                Why Partner With Us
              </p>
              <h2 className="mt-3 text-2xl font-bold text-warm-900">
                The empanada your customers will keep coming back for
              </h2>
              <ul className="mt-6 space-y-3">
                {reasons.map((r) => (
                  <li key={r.text} className="flex items-start gap-3">
                    <r.icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-500 fill-current" />
                    <span className="text-sm text-warm-600">{r.text}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-warm-900 p-8 text-center">
              <p className="text-5xl font-bold text-brand-400">4.7<span className="text-2xl">/5</span></p>
              <p className="mt-1 text-warm-300 text-sm">Google rating · 5,000+ customers served</p>
              <div className="mt-4 flex justify-center gap-0.5 text-brand-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-current" />
                ))}
              </div>
              <p className="mt-6 text-warm-400 text-sm italic">
                &ldquo;The best empanadas we&apos;ve ever served at our venue. Our guests ask for them by name now.&rdquo;
              </p>
              <p className="mt-2 text-brand-500 text-xs font-semibold">— Toronto Hospitality Partner</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────── */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-warm-950">Ready to add Real Empanada to your menu?</h2>
          <p className="mt-3 text-brand-900">
            Use our catering inquiry form to get started. Select <strong>&ldquo;Wholesale / Ongoing Supply&rdquo;</strong> as
            the event type and we&apos;ll follow up with a wholesale account application and pricing sheet.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link href="/catering">
              <Button size="lg" className="bg-warm-950 text-warm-50 hover:bg-warm-800 font-semibold">
                Start Wholesale Inquiry
              </Button>
            </Link>
            <div className="flex flex-col gap-1 items-center">
              <a href="tel:+14165754421" className="inline-flex items-center gap-2 font-semibold text-warm-950 hover:text-warm-800 transition-colors">
                <Phone className="h-4 w-4" /> (416) 575-4421
              </a>
              <a href="mailto:richard.porras@realempanada.com" className="inline-flex items-center gap-2 font-semibold text-warm-950 hover:text-warm-800 transition-colors text-sm">
                <Mail className="h-4 w-4" /> richard.porras@realempanada.com
              </a>
            </div>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://realempanada.com" },
              { "@type": "ListItem", position: 2, name: "Wholesale", item: "https://realempanada.com/wholesale" },
            ],
          }),
        }}
      />
    </div>
  );
}
