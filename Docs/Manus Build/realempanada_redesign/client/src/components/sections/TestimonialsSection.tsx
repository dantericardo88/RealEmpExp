/**
 * TestimonialsSection — Social Proof
 * Design: Cream background, testimonial cards
 */

import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    quote:
      "These are hands-down the best empanadas I've ever had. The crust is perfectly crispy, the filling is rich and flavourful, and Mama's salsa? Addictive. We order every week.",
    author: "Sarah M.",
    location: "Toronto, ON",
    rating: 5,
  },
  {
    quote:
      "Real Empanada catered our wedding and it was a huge hit. Guests are still talking about it months later. The team was professional, the food was incredible, and the pricing was fair.",
    author: "James & Priya",
    location: "Mississauga, ON",
    rating: 5,
  },
  {
    quote:
      "As someone who's gluten-free, finding quality food that doesn't taste like cardboard is rare. These empanadas are the real deal — and they're naturally gluten-free. Game changer.",
    author: "Michael T.",
    location: "Vaughan, ON",
    rating: 5,
  },
];

export default function TestimonialsSection() {
  return (
    <section className="cream-section py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-14">
          <span className="section-label block mb-4">What People Say</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.22_0.04_50)]">
            Toronto's favourite empanadas.
          </h2>
        </div>

        {/* Testimonial cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-[oklch(1_0.008_80)] rounded-2xl p-8 border border-[oklch(0.88_0.02_75)] hover:shadow-md transition-shadow relative"
            >
              {/* Quote icon */}
              <div className="absolute top-6 right-6 opacity-10">
                <Quote className="h-12 w-12 text-[oklch(0.65_0.13_72)]" />
              </div>

              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[oklch(0.65_0.13_72)] text-[oklch(0.65_0.13_72)]" />
                ))}
              </div>

              {/* Quote */}
              <p className="font-body text-[oklch(0.35_0.04_55)] leading-relaxed mb-6 relative z-10">
                "{testimonial.quote}"
              </p>

              {/* Author */}
              <div className="border-t border-[oklch(0.88_0.02_75)] pt-4">
                <p className="font-label text-sm font-700 text-[oklch(0.22_0.04_50)]">
                  {testimonial.author}
                </p>
                <p className="font-body text-xs text-[oklch(0.52_0.04_60)] mt-0.5">
                  {testimonial.location}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Social proof stats */}
        <div className="mt-12 grid grid-cols-3 gap-6 max-w-3xl mx-auto text-center">
          <div>
            <p className="font-display text-4xl font-bold text-[oklch(0.65_0.13_72)]">2019</p>
            <p className="font-label text-xs font-600 uppercase tracking-wide text-[oklch(0.52_0.04_60)] mt-2">
              Founded
            </p>
          </div>
          <div>
            <p className="font-display text-4xl font-bold text-[oklch(0.65_0.13_72)]">5,000+</p>
            <p className="font-label text-xs font-600 uppercase tracking-wide text-[oklch(0.52_0.04_60)] mt-2">
              Happy Customers
            </p>
          </div>
          <div>
            <p className="font-display text-4xl font-bold text-[oklch(0.65_0.13_72)]">4.8★</p>
            <p className="font-label text-xs font-600 uppercase tracking-wide text-[oklch(0.52_0.04_60)] mt-2">
              Average Rating
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}
