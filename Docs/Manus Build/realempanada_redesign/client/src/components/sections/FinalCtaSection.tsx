/**
 * FinalCtaSection — Final Call to Action
 * Design: Gold gradient band with strong CTA
 */

import { ArrowRight, MapPin } from "lucide-react";

const LOGO_ICON = "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/logo-icon-light_38a0f6f2.png";

export default function FinalCtaSection() {
  return (
    <section className="gold-band py-20 lg:py-28">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

        {/* Logo icon */}
        <div className="mb-6">
          <img
            src={LOGO_ICON}
            alt="Real Empanada Crown"
            className="w-16 h-16 mx-auto"
          />
        </div>

        {/* Headline */}
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.18_0.04_50)] mb-6 leading-tight">
          Your family deserves better than boring takeout.
        </h2>

        {/* Sub-headline */}
        <p className="font-body text-lg text-[oklch(0.22_0.04_50)/80] mb-10 max-w-2xl mx-auto leading-relaxed">
          Dine in, order delivery, book catering, or subscribe. Three generations of family recipe. Zero stress. Zero shortcuts.
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <a
            href="https://order.realempanada.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[oklch(0.18_0.04_50)] text-[oklch(0.985_0.012_80)] font-label font-700 text-sm uppercase tracking-wide px-8 py-4 rounded-lg hover:bg-[oklch(0.25_0.04_50)] transition-colors shadow-xl"
          >
            Order Now
            <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="https://maps.google.com/?q=4190+Steeles+Ave+West+Unit+B9+Woodbridge+ON"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border-2 border-[oklch(0.18_0.04_50)] text-[oklch(0.18_0.04_50)] font-label font-700 text-sm uppercase tracking-wide px-8 py-4 rounded-lg hover:bg-[oklch(0.18_0.04_50)] hover:text-[oklch(0.985_0.012_80)] transition-colors"
          >
            <MapPin className="h-4 w-4" />
            Visit Our Restaurant
          </a>
        </div>

        {/* Contact info */}
        <p className="font-body text-sm text-[oklch(0.22_0.04_50)/70]">
          4190 Steeles Ave West, Unit B9 · Woodbridge, ON · (416) 575-4421
        </p>

      </div>
    </section>
  );
}
