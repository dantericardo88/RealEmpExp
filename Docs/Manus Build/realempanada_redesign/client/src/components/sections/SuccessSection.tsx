/**
 * SuccessSection — SB7 Step 7: Success
 * The transformation — what life looks like after choosing Real Empanada
 * Design: Cream background, before/after emotional contrast
 */

import { Heart, Smile, Home } from "lucide-react";

const transformations = [
  {
    icon: Home,
    before: "Stressful mealtime decisions",
    after: "Easy, delicious, reliable meals",
  },
  {
    icon: Smile,
    before: "Boring, repetitive takeout",
    after: "Authentic flavours that excite",
  },
  {
    icon: Heart,
    before: "Guilt from processed food",
    after: "Pride in feeding your family well",
  },
];

export default function SuccessSection() {
  return (
    <section className="cream-section py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-14">
          <span className="section-label block mb-4">The Transformation</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.22_0.04_50)] mb-6">
            From mealtime stress to{" "}
            <span className="italic text-[oklch(0.65_0.13_72)]">"what's for dinner?"</span>{" "}
            excitement.
          </h2>
          <p className="font-body text-lg text-[oklch(0.42_0.04_55)] max-w-2xl mx-auto leading-relaxed">
            When you choose Real Empanada, you're not just ordering food — you're choosing
            quality, authenticity, and the peace of mind that comes with feeding your family
            something real.
          </p>
        </div>

        {/* Transformation cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 mb-16">
          {transformations.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="bg-[oklch(1_0.008_80)] rounded-2xl p-8 border border-[oklch(0.88_0.02_75)] text-center"
              >
                <div className="w-14 h-14 rounded-full bg-[oklch(0.65_0.13_72)/10] flex items-center justify-center mx-auto mb-6">
                  <Icon className="h-7 w-7 text-[oklch(0.65_0.13_72)]" />
                </div>

                {/* Before */}
                <div className="mb-4">
                  <p className="font-label text-xs font-700 uppercase tracking-wide text-[oklch(0.55_0.18_28)] mb-2">
                    Before
                  </p>
                  <p className="font-body text-sm text-[oklch(0.45_0.04_55)] line-through">
                    {item.before}
                  </p>
                </div>

                {/* Arrow */}
                <div className="w-px h-6 bg-[oklch(0.88_0.02_75)] mx-auto mb-4" />

                {/* After */}
                <div>
                  <p className="font-label text-xs font-700 uppercase tracking-wide text-[oklch(0.42_0.10_150)] mb-2">
                    After
                  </p>
                  <p className="font-display text-base font-bold text-[oklch(0.22_0.04_50)]">
                    {item.after}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Success story */}
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-[oklch(1_0.008_80)] rounded-2xl p-8 lg:p-10 border border-[oklch(0.88_0.02_75)]">
            <p className="font-display text-2xl sm:text-3xl italic text-[oklch(0.35_0.04_55)] leading-relaxed mb-6">
              "Every empanada is hand-crafted with the same three-generation family recipe. That's our promise."
            </p>
            <div className="crown-divider justify-center mb-4">
              <span className="font-display text-2xl text-[oklch(0.65_0.13_72)]">♛</span>
            </div>
            <p className="font-label text-sm font-700 text-[oklch(0.22_0.04_50)] uppercase tracking-wide">
              Richard Porras, Founder
            </p>
            <p className="font-body text-xs text-[oklch(0.52_0.04_60)] mt-1">
              Real Empanada Corporation
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}
