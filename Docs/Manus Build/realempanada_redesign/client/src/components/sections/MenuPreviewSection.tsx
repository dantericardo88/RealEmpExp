/**
 * MenuPreviewSection — Show the product
 * Design: Cream background, card grid with food photos
 */

import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

// Authentic Real Empanada photos from Instagram
const CLOSEUP_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_closeup_5d0bc89d.jpg";
const PLATTER_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_spread_d8e6c65f.jpg";
const BOXES_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_salsa_5c0f7e3a.jpg";

const menuItems = [
  {
    name: "Beef & Potato",
    description: "Slow-braised beef with seasoned potato in our crispy golden shell. The classic.",
    tag: "Most Popular",
    tagColor: "oklch(0.65_0.13_72)",
    tagBg: "oklch(0.65_0.13_72)/10",
    image: CLOSEUP_URL,
    price: "From $4.50",
  },
  {
    name: "Chicken",
    description: "Tender seasoned chicken with peppers and onions. Light, flavourful, satisfying.",
    tag: "Fan Favourite",
    tagColor: "oklch(0.42_0.10_150)",
    tagBg: "oklch(0.42_0.10_150)/10",
    image: PLATTER_URL,
    price: "From $4.50",
  },
  {
    name: "Cheese",
    description: "Melted Colombian white cheese in a perfectly crispy golden shell. Simple, perfect, addictive.",
    tag: "Vegetarian",
    tagColor: "oklch(0.42_0.10_150)",
    tagBg: "oklch(0.42_0.10_150)/10",
    image: BOXES_URL,
    price: "From $4.50",
  },
];

const extras = [
  "Vegan (Beyond Meat / Impossible Meat)",
  "BBQ Chicharrón / Pork Belly",
  "Pre-Cooked (Frozen at Home)",
  "Mama's Signature Salsa",
  "Colombian Popsicles (Paletas)",
];

export default function MenuPreviewSection() {
  return (
    <section className="cream-section py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <span className="section-label block mb-3">The Menu</span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.22_0.04_50)]">
              Made fresh. Every day.
            </h2>
          </div>
          <Link href="/menu" className="btn-outline-espresso self-start sm:self-auto whitespace-nowrap">
            Full Menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Menu cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {menuItems.map((item, index) => (
            <div
              key={index}
              className="bg-[oklch(1_0.008_80)] rounded-2xl overflow-hidden shadow-sm border border-[oklch(0.88_0.02_75)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
            >
              {/* Image */}
              <div className="relative h-52 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.22_0.04_50)/30] to-transparent" />
                {/* Tag */}
                <div
                  className="absolute top-3 left-3 font-label text-xs font-700 uppercase tracking-wide px-3 py-1 rounded-full"
                  style={{
                    color: `oklch(${item.tagColor})`,
                    background: `oklch(${item.tagBg})`,
                    backdropFilter: "blur(8px)",
                    backgroundColor: "oklch(0.985 0.012 80 / 0.9)",
                  }}
                >
                  {item.tag}
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-display text-xl font-bold text-[oklch(0.22_0.04_50)]">
                    {item.name}
                  </h3>
                  <span className="font-label text-sm font-700 text-[oklch(0.65_0.13_72)] whitespace-nowrap ml-2">
                    {item.price}
                  </span>
                </div>
                <p className="font-body text-sm text-[oklch(0.45_0.04_55)] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Also available */}
        <div className="mt-10 bg-[oklch(1_0.008_80)] rounded-2xl p-6 lg:p-8 border border-[oklch(0.88_0.02_75)]">
          <h3 className="font-display text-xl font-bold text-[oklch(0.22_0.04_50)] mb-4">
            Also on the menu:
          </h3>
          <div className="flex flex-wrap gap-3">
            {extras.map((extra) => (
              <span
                key={extra}
                className="font-label text-sm font-600 text-[oklch(0.35_0.04_55)] bg-[oklch(0.94_0.02_80)] rounded-full px-4 py-2"
              >
                {extra}
              </span>
            ))}
          </div>
          <p className="font-body text-sm text-[oklch(0.52_0.04_60)] mt-4">
            Every order includes a complimentary salsa: mild, medium, hot, or fire. 🔥
          </p>
        </div>

      </div>
    </section>
  );
}
