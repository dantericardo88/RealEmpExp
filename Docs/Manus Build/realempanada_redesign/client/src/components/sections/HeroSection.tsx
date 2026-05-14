/**
 * HeroSection — SB7 Step 1: Character
 * The customer is the hero. State what's at stake.
 * Design: Full-width split layout — headline left, hero image right
 */

import { ArrowRight, CheckCircle } from "lucide-react";
import { Link } from "wouter";

// Authentic Real Empanada photos from Instagram
const HERO_FOOD_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_hand_0f2f0d26.jpg";
const PERSON_EATING_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_plated_cebcdadd.jpg";

const trustBadges = [
  "Gluten-Free",
  "Halal Certified",
  "Crispy & Golden",
  "Family Recipe Since 2019",
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[oklch(0.985_0.012_80)]">
      {/* Subtle warm gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-[oklch(0.96_0.025_75)/40] via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center min-h-[85vh] py-12 lg:py-0">

          {/* Left: Content */}
          <div className="order-2 lg:order-1 animate-fade-in-up">
            {/* Label */}
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-8 bg-[oklch(0.65_0.13_72)]" />
              <span className="section-label">Toronto's Favourite</span>
            </div>

            {/* Headline */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[oklch(0.22_0.04_50)] leading-[1.1] mb-6">
              Authentic Colombian
              <span className="block text-[oklch(0.62_0.14_68)]"> Empanadas.</span>
              <span className="block font-normal italic text-[oklch(0.35_0.04_55)] text-3xl sm:text-4xl lg:text-5xl mt-1">
                Made with Love.
              </span>
            </h1>

            {/* Sub-headline */}
            <p className="font-body text-lg text-[oklch(0.42_0.04_55)] leading-relaxed mb-8 max-w-lg">
              Three generations of family recipes — hand-crafted fresh every day.
              Perfectly crispy shells with savory, seasoned fillings. Mama's signature salsa. Zero shortcuts.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4 mb-10">
              <a
                href="https://order.realempanada.com"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
              >
                Order Now
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link href="/menu" className="btn-outline-espresso">
                See Our Menu
              </Link>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-3">
              {trustBadges.map((badge) => (
                <div
                  key={badge}
                  className="flex items-center gap-1.5 bg-[oklch(0.94_0.02_80)] rounded-full px-3 py-1.5"
                >
                  <CheckCircle className="h-3.5 w-3.5 text-[oklch(0.65_0.13_72)] flex-shrink-0" />
                  <span className="font-label text-xs font-600 text-[oklch(0.35_0.04_55)] tracking-wide">
                    {badge}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Images */}
          <div className="order-1 lg:order-2 relative animate-fade-in-up animate-delay-200">
            {/* Main hero image */}
            <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-[oklch(0.22_0.04_50)/15]">
              <img
                src={HERO_FOOD_URL}
                alt="Real Empanada — golden Colombian empanadas with cross-section showing filling, Postobon drinks in background"
                className="w-full h-[400px] sm:h-[500px] lg:h-[580px] object-cover"
              />
              {/* Warm overlay at bottom */}
              <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[oklch(0.22_0.04_50)/30] to-transparent" />
            </div>

            {/* Floating person card */}
            <div className="absolute -bottom-6 -left-4 lg:-left-8 w-36 h-44 sm:w-44 sm:h-56 rounded-xl overflow-hidden shadow-xl border-4 border-[oklch(0.985_0.012_80)]">
              <img
                src={PERSON_EATING_URL}
                alt="Real Empanada branded packaging — paper bag with gold crown logo label"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Gold accent badge */}
            <div className="absolute top-4 right-4 gold-band rounded-xl px-4 py-3 shadow-lg">
              <p className="font-display text-2xl font-bold text-[oklch(0.18_0.04_50)] leading-none">3</p>
              <p className="font-label text-xs font-700 text-[oklch(0.22_0.04_50)] uppercase tracking-wide leading-tight mt-0.5">
                Generations<br />of Recipe
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Wave divider */}
      <div className="wave-divider mt-4">
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" fill="oklch(0.96 0.02 80)" />
        </svg>
      </div>
    </section>
  );
}
