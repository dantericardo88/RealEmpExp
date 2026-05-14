/**
 * ProblemSection — SB7 Step 2: Problem
 * External, Internal, Philosophical problems
 * Design: Cream background, warm typography
 */

import { Clock, Frown, Heart } from "lucide-react";

const problems = [
  {
    icon: Clock,
    title: "No time to cook.",
    description:
      "You want to feed your family something real — not processed, not boring. But life is busy and the kitchen stays cold.",
  },
  {
    icon: Frown,
    title: "Tired of the same takeout.",
    description:
      "Pizza again? Another burger? Your family deserves something different. Something with soul, with story, with flavour.",
  },
  {
    icon: Heart,
    title: "You miss real home cooking.",
    description:
      "The kind your grandmother made. The kind that fills the house with warmth. That food still exists — you just need to know where to find it.",
  },
];

export default function ProblemSection() {
  return (
    <section className="cream-section py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <span className="section-label block mb-4">We Understand</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.22_0.04_50)] mb-6">
            Mealtime shouldn't be{" "}
            <span className="italic text-[oklch(0.55_0.18_28)]">this hard.</span>
          </h2>
          <p className="font-body text-lg text-[oklch(0.42_0.04_55)] leading-relaxed">
            You want quality food that brings people together — without the hours in the kitchen,
            without the guilt of another processed meal, without settling for less.
          </p>
        </div>

        {/* Problem cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {problems.map((problem, index) => {
            const Icon = problem.icon;
            return (
              <div
                key={index}
                className="bg-[oklch(1_0.008_80)] rounded-2xl p-8 shadow-sm border border-[oklch(0.88_0.02_75)] hover:shadow-md transition-shadow group"
              >
                <div className="w-12 h-12 rounded-xl bg-[oklch(0.55_0.18_28)/10] flex items-center justify-center mb-5 group-hover:bg-[oklch(0.55_0.18_28)/15] transition-colors">
                  <Icon className="h-6 w-6 text-[oklch(0.55_0.18_28)]" />
                </div>
                <h3 className="font-display text-xl font-bold text-[oklch(0.22_0.04_50)] mb-3">
                  {problem.title}
                </h3>
                <p className="font-body text-[oklch(0.45_0.04_55)] leading-relaxed">
                  {problem.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Transition statement */}
        <div className="mt-16 max-w-3xl mx-auto text-center">
          <div className="crown-divider justify-center">
            <span className="font-display text-2xl text-[oklch(0.65_0.13_72)]">♛</span>
          </div>
          <p className="font-display text-xl sm:text-2xl italic text-[oklch(0.35_0.04_55)] mt-4">
            "There's a better way — and it starts with a Real Empanada."
          </p>
        </div>

      </div>
    </section>
  );
}
