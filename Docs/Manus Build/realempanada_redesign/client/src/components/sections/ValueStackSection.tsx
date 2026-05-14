/**
 * ValueStackSection — "What makes Real Empanada different"
 * 6 key differentiators from the original SB7 site
 * Design: Warm ivory background, icon grid
 */

import { Leaf, Shield, Snowflake, RefreshCw, AlertCircle, ChefHat } from "lucide-react";

const values = [
  {
    icon: Leaf,
    title: "Gluten-Free",
    description:
      "Every empanada is made with our naturally gluten-free masa. No cross-contamination. Safe for the whole family.",
    color: "oklch(0.42_0.10_150)",
  },
  {
    icon: Shield,
    title: "Halal Certified",
    description:
      "All our meats and ingredients are halal certified. We take dietary trust seriously.",
    color: "oklch(0.55_0.14_250)",
  },
  {
    icon: Snowflake,
    title: "Fresh, Never Frozen",
    description:
      "Made fresh daily in our kitchen. We never freeze our empanadas — what you get is what we just made.",
    color: "oklch(0.55_0.18_220)",
  },
  {
    icon: RefreshCw,
    title: "Skip or Pause Anytime",
    description:
      "Life happens. Subscribers can skip a week or pause their subscription at any time — no questions asked.",
    color: "oklch(0.65_0.13_72)",
  },
  {
    icon: AlertCircle,
    title: "Allergen Transparent",
    description:
      "Every flavour comes with full ingredient and allergen information. You always know exactly what you're eating.",
    color: "oklch(0.60_0.18_50)",
  },
  {
    icon: ChefHat,
    title: "Chef's Picks",
    description:
      "Richard personally develops every new flavour. When something makes the menu, it's because it's earned its place.",
    color: "oklch(0.55_0.15_30)",
  },
];

export default function ValueStackSection() {
  return (
    <section className="bg-[oklch(0.985_0.012_80)] py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-14">
          <span className="section-label block mb-4">Why Real Empanada</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.22_0.04_50)] mb-4">
            Not all empanadas are created equal.
          </h2>
          <p className="font-body text-lg text-[oklch(0.42_0.04_55)] max-w-2xl mx-auto leading-relaxed">
            We've built Real Empanada around the things that matter most to families who care about what they eat.
          </p>
        </div>

        {/* Value grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <div
                key={index}
                className="bg-[oklch(1_0.008_80)] rounded-2xl p-7 border border-[oklch(0.88_0.02_75)] hover:shadow-md transition-all duration-300 group"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                  style={{ backgroundColor: `${value.color}18` }}
                >
                  <Icon
                    className="h-6 w-6"
                    style={{ color: value.color }}
                  />
                </div>
                <h3 className="font-display text-xl font-bold text-[oklch(0.22_0.04_50)] mb-3">
                  {value.title}
                </h3>
                <p className="font-body text-sm text-[oklch(0.45_0.04_55)] leading-relaxed">
                  {value.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Partnership credibility bar */}
        <div className="mt-14 pt-10 border-t border-[oklch(0.88_0.02_75)]">
          <p className="text-center font-label text-xs font-700 uppercase tracking-[0.15em] text-[oklch(0.52_0.04_60)] mb-6">
            Trusted by
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-16">
            {[
              "Sysco Canada",
              "Toronto Blue Jays",
              "Legends Global",
              "GTA Farmers Markets",
              "St. Catharines Flower & Wine Festival",
            ].map((partner) => (
              <span
                key={partner}
                className="font-label text-sm font-700 text-[oklch(0.42_0.04_55)] uppercase tracking-wide"
              >
                {partner}
              </span>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
