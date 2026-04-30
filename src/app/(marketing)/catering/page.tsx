import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Users,
  ChefHat,
  CalendarCheck,
  Phone,
  Mail,
  Check,
  Star,
  Building,
  Heart,
  Music,
  ArrowRight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Catering",
  description:
    "Authentic Colombian empanadas for corporate events, weddings, festivals, and everything in between. Minimum 50 units. From $2.50/empanada. Get a custom catering quote from Real Empanada.",
};

const eventTypes = [
  { icon: Building, label: "Corporate Events" },
  { icon: Heart, label: "Weddings" },
  { icon: Star, label: "Birthday Parties" },
  { icon: Music, label: "Festivals & Markets" },
  { icon: Users, label: "Graduations" },
  { icon: ChefHat, label: "School & Community" },
  { icon: CalendarCheck, label: "Any Occasion" },
];

const packages = [
  {
    name: "Starter Package",
    units: "50–100 units",
    price: "$2.50/ea",
    features: ["3 flavour choices", "48-hour notice required"],
    popular: false,
  },
  {
    name: "Royal Package",
    units: "100–300 units",
    price: "$2.25/ea",
    features: ["6 flavour choices", "Includes serving setup", "72-hour notice required"],
    popular: true,
  },
  {
    name: "Grand Feast",
    units: "300+ units",
    price: "$2.25/ea",
    features: ["All 16+ flavours", "Dedicated coordinator", "5-day notice required"],
    popular: false,
  },
];

const includes = [
  "Fresh-made day of event",
  "Mama's Signature Salsa (your heat choice)",
  "Halal certified",
  "Gluten-free corn masa",
  "Recyclable serving trays",
  "Dietary labeling for guests",
];

const testimonials = [
  {
    quote:
      "Real Empanada catered our office holiday party and it was a massive hit. Ordering 200 empanadas was seamless.",
    name: "Marcus T.",
    role: "Corporate Client",
  },
  {
    quote:
      "We had Real Empanada at our wedding and guests are still talking about it months later.",
    name: "Sofia R.",
    role: "Bride",
  },
  {
    quote:
      "The school fundraiser was our best yet. Everyone loved them and we sold out!",
    name: "Mrs. Chen",
    role: "School Coordinator",
  },
];

const steps = [
  {
    number: "1",
    heading: "Contact us with event details",
    desc: "Tell us your event date, location, expected headcount, and any dietary needs.",
  },
  {
    number: "2",
    heading: "We'll create your custom quote",
    desc: "Our team will put together a tailored package and pricing within 24 hours.",
  },
  {
    number: "3",
    heading: "Confirm and we handle the rest",
    desc: "Lock in your order with a deposit and we'll take care of everything on the day.",
  },
];

export default function CateringPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-200">
            Catering
          </p>
          <h1 className="mt-4 text-4xl font-bold text-warm-950 sm:text-5xl">
            Bring the Royal Feast to Your Event
          </h1>
          <p className="mt-6 text-lg text-brand-900">
            Authentic Colombian empanadas for corporate events, weddings, festivals, and
            everything in between. Minimum 50 units. From $2.50/empanada.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/support">
              <Button
                size="lg"
                className="bg-warm-50 text-brand-500 hover:bg-warm-100 font-semibold shadow-lg shadow-black/25"
              >
                Get a Quote
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a href="tel:4165754421">
              <Button
                size="lg"
                variant="outline"
                className="border-warm-950/30 text-warm-950 hover:bg-warm-950/10"
              >
                <Phone className="mr-2 h-4 w-4" />
                Call (416) 575-4421
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Event Types */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-warm-900">
              We cater all kinds of celebrations
            </h2>
            <p className="mt-3 text-lg text-warm-500">
              From intimate gatherings to large-scale festivals — we scale with you.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-4">
            {eventTypes.map((event, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-3 rounded-2xl bg-warm-100 p-6 text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/15 text-brand-500">
                  <event.icon className="h-6 w-6" />
                </div>
                <span className="text-sm font-semibold text-warm-900">{event.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Packages */}
      <section className="bg-warm-100 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-warm-900">Catering packages</h2>
            <p className="mt-3 text-lg text-warm-500">
              Transparent pricing. No surprises. Just great empanadas.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {packages.map((pkg, i) => (
              <Card
                key={i}
                className={
                  pkg.popular
                    ? "relative border-brand-500 ring-2 ring-brand-500"
                    : "relative"
                }
              >
                {pkg.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-warm-950">
                      Most Popular
                    </span>
                  </div>
                )}
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold text-warm-900">{pkg.name}</h3>
                  <p className="mt-1 text-sm text-warm-500">{pkg.units}</p>
                  <p className="mt-4 text-3xl font-bold text-brand-500">{pkg.price}</p>
                  <ul className="mt-6 space-y-3">
                    {pkg.features.map((feature, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-warm-600">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href="/support" className="mt-6 block">
                    <Button
                      className={
                        pkg.popular
                          ? "w-full bg-brand-500 text-warm-950 hover:bg-brand-600 font-semibold"
                          : "w-full"
                      }
                      variant={pkg.popular ? "default" : "outline"}
                    >
                      Get a Quote
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* What's Included */}
      <section className="py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-warm-900">
              Every catering order includes
            </h2>
            <p className="mt-3 text-lg text-warm-500">
              We believe in setting you up for success — no extras needed.
            </p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {includes.map((item, i) => (
              <div key={i} className="flex items-center gap-3 rounded-2xl bg-warm-100 px-5 py-4">
                <Check className="h-5 w-5 shrink-0 text-brand-500" />
                <span className="text-warm-700">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-warm-100 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-warm-900">
              What our catering clients say
            </h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {testimonials.map((t, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex gap-0.5 text-brand-500">
                    {[...Array(5)].map((_, s) => (
                      <Star key={s} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm text-warm-600 leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-4 border-t border-warm-200 pt-4">
                    <p className="text-sm font-semibold text-warm-900">{t.name}</p>
                    <p className="text-xs text-warm-500">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How to Book */}
      <section className="py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-warm-900">How to book</h2>
            <p className="mt-3 text-lg text-warm-500">
              Three easy steps to your perfect catering experience.
            </p>
          </div>
          <div className="mt-12 space-y-6">
            {steps.map((step, i) => (
              <div key={i} className="flex gap-5 rounded-2xl bg-warm-100 p-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-warm-950">
                  {step.number}
                </div>
                <div>
                  <h3 className="font-semibold text-warm-900">{step.heading}</h3>
                  <p className="mt-1 text-sm text-warm-500">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/support">
              <Button size="lg" className="font-semibold">
                Start Your Catering Request
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a href="tel:4165754421">
              <Button size="lg" variant="outline">
                <Phone className="mr-2 h-4 w-4" />
                (416) 575-4421
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-warm-950">
            Ready to make your event unforgettable?
          </h2>
          <p className="mt-4 text-lg text-brand-900">
            Our catering team is standing by. Reach out and let&apos;s build your perfect
            feast together.
          </p>
          <div className="mt-6 flex flex-col items-center gap-2 text-brand-900">
            <a
              href="tel:4165754421"
              className="flex items-center gap-2 font-semibold hover:text-warm-950 transition-colors"
            >
              <Phone className="h-4 w-4" />
              (416) 575-4421
            </a>
            <a
              href="mailto:richard.porras@realempanada.com"
              className="flex items-center gap-2 font-semibold hover:text-warm-950 transition-colors"
            >
              <Mail className="h-4 w-4" />
              richard.porras@realempanada.com
            </a>
          </div>
          <Link href="/support">
            <Button
              size="lg"
              className="mt-8 bg-warm-50 text-brand-500 hover:bg-warm-100 font-semibold shadow-lg shadow-black/25"
            >
              Request a Catering Quote
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
