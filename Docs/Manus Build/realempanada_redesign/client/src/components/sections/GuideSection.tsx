/**
 * GuideSection — SB7 Step 3: Guide
 * Real Empanada as the trusted guide — Empathy + Authority
 * Design: Split layout with large food image and story copy
 */

import { Award, Users, Leaf } from "lucide-react";
import { Link } from "wouter";

// Real photo — team outside Beaches Toronto location
const SPREAD_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/storefront_team_beaches_2bf34462.jpeg";

const credentials = [
  {
    icon: Award,
    stat: "2019",
    label: "Family-Founded",
  },
  {
    icon: Users,
    stat: "3",
    label: "Generations of Recipe",
  },
  {
    icon: Leaf,
    stat: "100%",
    label: "Fresh, Never Frozen",
  },
];

export default function GuideSection() {
  return (
    <section className="bg-[oklch(0.985_0.012_80)] py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">

          {/* Left: Image */}
          <div className="relative">
            <div className="rounded-2xl overflow-hidden shadow-2xl shadow-[oklch(0.22_0.04_50)/12]">
              <img
                src={SPREAD_URL}
                alt="Real Empanada team outside the Beaches Toronto storefront — OPEN sign and Real Empanada signage"
                className="w-full h-[400px] sm:h-[500px] object-cover"
              />
            </div>

            {/* Floating credential cards */}
            <div className="absolute -bottom-6 -right-4 lg:-right-8 grid grid-cols-3 gap-2">
              {credentials.map((cred, i) => {
                const Icon = cred.icon;
                return (
                  <div
                    key={i}
                    className="bg-[oklch(0.985_0.012_80)] rounded-xl p-3 shadow-lg border border-[oklch(0.88_0.02_75)] text-center"
                  >
                    <Icon className="h-4 w-4 text-[oklch(0.65_0.13_72)] mx-auto mb-1" />
                    <p className="font-display text-lg font-bold text-[oklch(0.22_0.04_50)] leading-none">
                      {cred.stat}
                    </p>
                    <p className="font-label text-[10px] font-600 text-[oklch(0.52_0.04_60)] uppercase tracking-wide leading-tight mt-0.5">
                      {cred.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Story */}
          <div className="lg:pl-4">
            <span className="section-label block mb-4">Our Story</span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.22_0.04_50)] mb-6 leading-tight">
              We know what it means to{" "}
              <span className="italic text-[oklch(0.62_0.14_68)]">eat good.</span>
            </h2>

            <div className="space-y-5 font-body text-[oklch(0.42_0.04_55)] leading-relaxed text-lg">
              <p>
                Real Empanada was born from a family kitchen in Toronto. At 13, founder Richard Porras
                combined two competing chefs' recipes at his parents' restaurant, Motivos — and customers
                called them the best empanadas they'd ever eaten. That recipe hasn't changed since.
              </p>
              <p>
                Every empanada is hand-crafted fresh daily using locally sourced ingredients.
                Our masa is made from scratch. Our fillings are slow-cooked. Mama's signature
                salsa is made in-house. No shortcuts. No compromises.
              </p>
              <p>
                We're not just a restaurant — we're a family feeding your family. And we understand
                that what you eat matters. That's why everything we make is{" "}
                <strong className="text-[oklch(0.22_0.04_50)]">gluten-free, halal certified,</strong>{" "}
                and made with ingredients you can trust.
              </p>
            </div>

            {/* Richard's quote */}
            <blockquote className="mt-8 border-l-4 border-[oklch(0.65_0.13_72)] pl-5">
              <p className="font-display text-lg italic text-[oklch(0.35_0.04_55)] leading-relaxed">
                “I want every family to experience the empanadas I grew up making — the real deal.”
              </p>
              <footer className="mt-2 font-label text-xs font-700 uppercase tracking-wide text-[oklch(0.65_0.13_72)]">
                — Richard Porras, Founder
              </footer>
            </blockquote>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/about" className="btn-gold">
                Read Our Full Story
              </Link>
            </div>

            {/* Certifications */}
            <div className="mt-8 flex flex-wrap gap-3">
              {["Gluten-Free Certified", "Halal Certified", "Locally Sourced", "No Preservatives"].map((cert) => (
                <span
                  key={cert}
                  className="font-label text-xs font-700 text-[oklch(0.42_0.10_150)] bg-[oklch(0.42_0.10_150)/8] border border-[oklch(0.42_0.10_150)/20] rounded-full px-3 py-1.5 uppercase tracking-wide"
                >
                  {cert}
                </span>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
