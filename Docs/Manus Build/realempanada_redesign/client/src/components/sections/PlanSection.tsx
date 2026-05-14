/**
 * PlanSection — SB7 Step 4: Plan
 * 3 simple steps to get empanadas
 * Design: Gold band background, numbered steps
 */

import { ArrowRight } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Choose Your Way",
    description:
      "Dine in at our Woodbridge location, order delivery through UberEats or DoorDash, book us for catering, or subscribe for weekly boxes.",
  },
  {
    number: "02",
    title: "Pick Your Flavour",
    description:
      "Beef, chicken, cheese, vegetarian, or vegan. Every empanada comes with Mama's signature salsa — mild, medium, hot, or fire.",
  },
  {
    number: "03",
    title: "Eat Good. Live Royal.",
    description:
      "Fresh, hand-crafted empanadas made the way they've always been made. No guilt. No compromise. Just real food made with love.",
  },
];

export default function PlanSection() {
  return (
    <section className="gold-band py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <div className="text-center mb-16">
          <span className="font-label text-xs font-700 uppercase tracking-[0.15em] text-[oklch(0.22_0.04_50)/70] block mb-4">
            Getting Started
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.18_0.04_50)] mb-4">
            Three steps to your best meal.
          </h2>
          <p className="font-body text-lg text-[oklch(0.25_0.04_50)/80] max-w-xl mx-auto">
            We've made it simple. Because great food shouldn't come with a complicated process.
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 lg:gap-12 relative">
          {/* Connector line (desktop) */}
          <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-px bg-[oklch(0.22_0.04_50)/20]" />

          {steps.map((step, index) => (
            <div key={index} className="relative text-center group">
              {/* Number */}
              <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-full bg-[oklch(0.18_0.04_50)] shadow-xl mb-6 mx-auto">
                <span className="font-display text-3xl font-bold text-[oklch(0.72_0.12_75)]">
                  {step.number}
                </span>
              </div>

              {/* Arrow between steps */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 -right-6 z-10">
                  <ArrowRight className="h-5 w-5 text-[oklch(0.22_0.04_50)/40]" />
                </div>
              )}

              <h3 className="font-display text-xl font-bold text-[oklch(0.18_0.04_50)] mb-3">
                {step.title}
              </h3>
              <p className="font-body text-[oklch(0.22_0.04_50)/75] leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-14">
          <a
            href="https://order.realempanada.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[oklch(0.18_0.04_50)] text-[oklch(0.985_0.012_80)] font-label font-700 text-sm uppercase tracking-wide px-8 py-4 rounded-lg hover:bg-[oklch(0.25_0.04_50)] transition-colors shadow-lg"
          >
            Start Your Order
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

      </div>
    </section>
  );
}
