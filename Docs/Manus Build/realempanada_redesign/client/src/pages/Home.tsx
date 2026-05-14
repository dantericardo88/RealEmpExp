/**
 * Real Empanada — Home Page
 * Design: "Royal Kitchen" — Artisan Modernism
 * StoryBrand SB7 Structure:
 *   1. Hero — Character (customer) + What's at stake
 *   2. Problem — External, Internal, Philosophical
 *   3. Guide — Empathy + Authority (Real Empanada)
 *   4. Plan — 3 simple steps
 *   5. Call to Action — Direct + Transitional
 *   6. Avoid Failure — What they miss without us
 *   7. Success — The transformation
 */

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/sections/HeroSection";
import ProblemSection from "@/components/sections/ProblemSection";
import GuideSection from "@/components/sections/GuideSection";
import PlanSection from "@/components/sections/PlanSection";
import MenuPreviewSection from "@/components/sections/MenuPreviewSection";
import WaysToOrderSection from "@/components/sections/WaysToOrderSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import PricingSection from "@/components/sections/PricingSection";
import SuccessSection from "@/components/sections/SuccessSection";
import FinalCtaSection from "@/components/sections/FinalCtaSection";
import InstagramSection from "@/components/sections/InstagramSection";
import ValueStackSection from "@/components/sections/ValueStackSection";
import LeadMagnetSection from "@/components/sections/LeadMagnetSection";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* SB7 Step 1: Character — The Hero's World */}
        <HeroSection />

        {/* SB7 Step 2: Problem — What's standing in the way */}
        <ProblemSection />

        {/* SB7 Step 3: Guide — Real Empanada as the trusted guide */}
        <GuideSection />

        {/* SB7 Step 4: Plan — 3 simple steps */}
        <PlanSection />

        {/* Menu Preview — Show the product */}
        <MenuPreviewSection />

        {/* Ways to Order — 4 channels */}
        <WaysToOrderSection />

        {/* Why Real Empanada — 6 differentiators */}
        <ValueStackSection />

        {/* Social Proof — Testimonials */}
        <TestimonialsSection />

        {/* Pricing */}
        <PricingSection />

        {/* SB7 Step 7: Success — The transformation */}
        <SuccessSection />

        {/* Instagram Feed */}
        <InstagramSection />

        {/* Lead Magnet — Free Flavor Guide */}
        <LeadMagnetSection />

        {/* Final CTA */}
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}
