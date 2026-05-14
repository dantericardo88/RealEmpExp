/**
 * PricingSection — Pricing & Subscription
 * Design: Ivory background, warm card layout
 */

import { Check, ArrowRight } from "lucide-react";

const plans = [
  {
    name: "Individual",
    price: "$4.50",
    unit: "per empanada",
    description: "Perfect for trying us out or a quick meal.",
    features: [
      "Any flavour",
      "Complimentary salsa included",
      "Dine in or pickup",
      "No minimum order",
    ],
    cta: "Order Now",
    ctaHref: "https://order.realempanada.com",
    popular: false,
  },
  {
    name: "Family Box",
    price: "$36",
    unit: "per box of 10",
    description: "Feed the whole family. Mix and match flavours.",
    features: [
      "10 empanadas",
      "Mix any flavours",
      "2 salsas included",
      "Delivery or pickup",
      "Save vs. individual",
    ],
    cta: "Order a Box",
    ctaHref: "https://order.realempanada.com",
    popular: true,
  },
  {
    name: "Weekly Subscription",
    price: "$120",
    unit: "per month",
    description: "Fresh empanadas delivered to your door every week.",
    features: [
      "Weekly delivery box",
      "Customizable flavours",
      "Priority scheduling",
      "Subscriber discounts",
      "Cancel anytime",
    ],
    cta: "Subscribe & Save",
    ctaHref: "/subscribe",
    popular: false,
  },
];

export default function PricingSection() {
  return (
    <section className="bg-[oklch(0.985_0.012_80)] py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-14">
          <span className="section-label block mb-4">Pricing</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.22_0.04_50)] mb-4">
            Real food at a fair price.
          </h2>
          <p className="font-body text-lg text-[oklch(0.42_0.04_55)] max-w-xl mx-auto">
            We believe great food should be accessible. No hidden fees. No surprises.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`rounded-2xl p-8 border transition-all duration-300 flex flex-col relative ${
                plan.popular
                  ? "border-[oklch(0.65_0.13_72)] shadow-xl shadow-[oklch(0.65_0.13_72)/15] bg-[oklch(0.22_0.04_50)]"
                  : "border-[oklch(0.88_0.02_75)] bg-[oklch(1_0.008_80)] hover:shadow-md"
              }`}
            >
              {/* Popular badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="gold-band font-label text-xs font-700 uppercase tracking-wide text-[oklch(0.18_0.04_50)] px-4 py-1.5 rounded-full shadow-md">
                    Most Popular
                  </span>
                </div>
              )}

              {/* Plan name */}
              <h3
                className={`font-display text-xl font-bold mb-1 ${
                  plan.popular ? "text-[oklch(0.72_0.12_75)]" : "text-[oklch(0.22_0.04_50)]"
                }`}
              >
                {plan.name}
              </h3>

              {/* Price */}
              <div className="mb-4">
                <span
                  className={`font-display text-4xl font-bold ${
                    plan.popular ? "text-[oklch(0.985_0.012_80)]" : "text-[oklch(0.22_0.04_50)]"
                  }`}
                >
                  {plan.price}
                </span>
                <span
                  className={`font-body text-sm ml-1 ${
                    plan.popular ? "text-[oklch(0.75_0.02_80)]" : "text-[oklch(0.52_0.04_60)]"
                  }`}
                >
                  {plan.unit}
                </span>
              </div>

              {/* Description */}
              <p
                className={`font-body text-sm leading-relaxed mb-6 ${
                  plan.popular ? "text-[oklch(0.80_0.02_80)]" : "text-[oklch(0.45_0.04_55)]"
                }`}
              >
                {plan.description}
              </p>

              {/* Features */}
              <ul className="space-y-2.5 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2.5">
                    <Check
                      className={`h-4 w-4 flex-shrink-0 ${
                        plan.popular ? "text-[oklch(0.72_0.12_75)]" : "text-[oklch(0.65_0.13_72)]"
                      }`}
                    />
                    <span
                      className={`font-body text-sm ${
                        plan.popular ? "text-[oklch(0.85_0.01_80)]" : "text-[oklch(0.42_0.04_55)]"
                      }`}
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <a
                href={plan.ctaHref}
                target={plan.ctaHref.startsWith("http") ? "_blank" : undefined}
                rel={plan.ctaHref.startsWith("http") ? "noopener noreferrer" : undefined}
                className={`inline-flex items-center justify-center gap-2 font-label font-700 text-sm uppercase tracking-wide px-6 py-3.5 rounded-lg transition-all ${
                  plan.popular
                    ? "gold-band text-[oklch(0.18_0.04_50)] hover:opacity-90"
                    : "border-2 border-[oklch(0.22_0.04_50)] text-[oklch(0.22_0.04_50)] hover:bg-[oklch(0.22_0.04_50)] hover:text-[oklch(0.985_0.012_80)]"
                }`}
              >
                {plan.cta}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          ))}
        </div>

        {/* Bulk/catering callout */}
        <div className="mt-10 max-w-5xl mx-auto bg-[oklch(0.96_0.02_80)] rounded-2xl p-6 lg:p-8 border border-[oklch(0.88_0.02_75)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[oklch(0.22_0.04_50)] mb-1">
              Catering, wholesale, or corporate orders?
            </h3>
            <p className="font-body text-sm text-[oklch(0.45_0.04_55)]">
              Bulk pricing from <strong>$2.25/empanada</strong> for 100+ units. Events, festivals, office catering — we've got you.
            </p>
          </div>
          <a
            href="mailto:richard.porras@realempanada.com?subject=Bulk%20Order%20Inquiry"
            className="btn-gold whitespace-nowrap"
          >
            Request a Quote
          </a>
        </div>

      </div>
    </section>
  );
}
