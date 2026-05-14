import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Wheat, BadgeCheck, Leaf, Users, MapPin, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Our Story — Authentic Colombian Empanadas Since 2019 | Real Empanada",
  description:
    "Richard Porras has been perfecting authentic Colombian empanadas since age 13. Three generations of family recipes, founded in 2019. Gluten-free, halal certified, made fresh daily in Woodbridge, Ontario.",
  keywords: [
    "authentic Colombian empanadas Toronto",
    "Colombian food Toronto",
    "Richard Porras empanadas",
    "Real Empanada story",
    "Colombian restaurant GTA",
    "family recipe empanadas",
  ],
  alternates: { canonical: "https://realempanada.com/about" },
};

const values = [
  {
    icon: Heart,
    title: "Family Recipe, Family Business",
    desc: "Every empanada is made from a recipe perfected over three generations — the same one Richard created at age 13.",
  },
  {
    icon: Leaf,
    title: "Fresh & Local",
    desc: "We partner with local farms for fresh produce and source premium proteins. No artificial preservatives, ever.",
  },
  {
    icon: Wheat,
    title: "Naturally Gluten-Free",
    desc: "Made with traditional corn masa — our empanadas are gluten-free by tradition, not by compromise.",
  },
  {
    icon: BadgeCheck,
    title: "Halal Certified",
    desc: "Every ingredient meets halal standards. We believe great food should be accessible to everyone.",
  },
];

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-200">
            Our Story
          </p>
          <h1 className="mt-4 text-4xl font-bold text-warm-950 sm:text-5xl">
            Three generations. One recipe. The real deal.
          </h1>
          <p className="mt-6 text-lg text-brand-900">
            Real Empanada isn&apos;t a brand we invented in a boardroom. It started in a
            family kitchen — and it&apos;s still made the same way today.
          </p>
        </div>
      </section>

      {/* Richard's Story */}
      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="prose prose-lg mx-auto">
            <h2 className="text-3xl font-bold text-warm-900">
              It started at his parents&apos; restaurant
            </h2>
            <p className="mt-4 text-warm-600">
              Richard Porras grew up in the kitchen at Motivos, his parents&apos; family
              restaurant in Toronto. As a young boy, he worked alongside two competing
              chefs — each with their own closely guarded family recipe for Colombian
              empanadas.
            </p>
            <p className="mt-4 text-warm-600">
              One Saturday, when Richard was just 13, both chefs called in sick. His father
              turned to him: &ldquo;You&apos;re up.&rdquo; Instead of picking one recipe,
              Richard did something no one expected — he combined the best of both.
            </p>
            <p className="mt-4 text-warm-600">
              Customers that night called them &ldquo;the best empanadas they&apos;d ever
              eaten.&rdquo; From that day forward, Richard was Motivos&apos; empanada maker.
              He called his creation &ldquo;Richard&apos;s Super Empanada.&rdquo;
            </p>

            <h2 className="mt-12 text-3xl font-bold text-warm-900">
              The recipe that wouldn&apos;t stay quiet
            </h2>
            <p className="mt-4 text-warm-600">
              When his parents closed Motivos in 2012, Richard moved into corporate life.
              But the requests kept coming. Friends, former customers, colleagues — everyone
              wanted those empanadas.
            </p>
            <p className="mt-4 text-warm-600">
              Richard spent years perfecting the recipe on the side, catering events and
              pop-ups. After a standout summer at Toronto&apos;s farmer&apos;s market in
              2019, he made his decision: leave corporate behind and dedicate himself to the
              craft full-time.
            </p>
            <p className="mt-4 text-warm-600">
              Real Empanada was born — a family-run business committed to making authentic
              Colombian empanadas accessible to everyone, using fresh, locally sourced
              ingredients.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-warm-100 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-warm-900">What we stand for</h2>
            <p className="mt-3 text-lg text-warm-500">
              Every empanada carries these promises.
            </p>
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-2">
            {values.map((v, i) => (
              <Card key={i}>
                <CardContent className="flex gap-4 p-6">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-500">
                    <v.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-warm-900">{v.title}</h3>
                    <p className="mt-1 text-sm text-warm-500">{v.desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Location + B2B */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <div className="flex items-center gap-2 text-brand-500">
                <MapPin className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-widest">
                  Visit Us
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-bold text-warm-900">
                Come taste the real deal
              </h2>
              <p className="mt-3 text-warm-600">
                Our Woodbridge kitchen is open Monday through Saturday.
                Walk in for fresh empanadas, Mama&apos;s Salsa, tropical paletas, and more.
              </p>
              <p className="mt-3 text-warm-500">
                4190 Steeles Ave West, Unit B9<br />
                Woodbridge, ON L4L 3S8
              </p>
              <p className="text-warm-500">Mon–Fri 11AM–7PM · Sat 11AM–6PM · Sun Closed</p>
              <p className="mt-1 text-warm-500">(416) 575-4421</p>
              <a href="https://maps.app.goo.gl/poDELWKobkaiQC6H9" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-500 hover:text-brand-400">
                Get Directions →
              </a>
            </div>
            <div>
              <div className="flex items-center gap-2 text-brand-500">
                <Users className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-widest">
                  Business Inquiries
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-bold text-warm-900">
                Catering, wholesale & events
              </h2>
              <p className="mt-3 text-warm-600">
                From corporate lunches and wedding midnight feasts to festival concessions
                and grocery partnerships — we offer bulk pricing starting at $2.25 per
                empanada for orders of 100+.
              </p>
              <Link href="/support" className="mt-4 inline-block">
                <Button variant="outline">
                  Get in Touch
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-warm-950">
            Ready to taste the difference?
          </h2>
          <p className="mt-4 text-lg text-brand-900">
            Three generations of family recipe. Delivered fresh to your door.
          </p>
          <Link href="/signup">
            <Button
              size="lg"
              className="mt-8 bg-warm-50 text-brand-500 hover:bg-warm-100 font-semibold shadow-lg shadow-black/25"
            >
              Start Your Subscription
            </Button>
          </Link>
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
              { "@type": "ListItem", position: 2, name: "Our Story", item: "https://realempanada.com/about" },
            ],
          }),
        }}
      />
    </div>
  );
}
