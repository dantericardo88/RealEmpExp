/**
 * WaysToOrderSection — 4 Business Channels
 * Design: Ivory background, icon cards
 */

import { UtensilsCrossed, Truck, Users, Package, MapPin, ExternalLink, Phone } from "lucide-react";

const channels = [
  {
    icon: UtensilsCrossed,
    title: "Dine In",
    description:
      "Walk in and enjoy freshly made empanadas on-site. Our Woodbridge location is open and welcoming. Walk-ins always welcome.",
    cta: "Get Directions",
    ctaHref: "https://maps.google.com/?q=4190+Steeles+Ave+West+Unit+B9+Woodbridge+ON",
    ctaExternal: true,
    detail: "4190 Steeles Ave W, Unit B9",
    accentColor: "oklch(0.65_0.13_72)",
    accentBg: "oklch(0.65_0.13_72)/10",
  },
  {
    icon: Truck,
    title: "Delivery",
    description:
      "Order through UberEats, DoorDash, or Ritual. Fresh empanadas delivered to your door within 10km. Hot and ready.",
    cta: "Order on UberEats",
    ctaHref: "https://www.ubereats.com/ca/store/real-empanada",
    ctaExternal: true,
    detail: "UberEats · DoorDash · Ritual",
    accentColor: "oklch(0.55_0.18_28)",
    accentBg: "oklch(0.55_0.18_28)/10",
  },
  {
    icon: Users,
    title: "Catering & Events",
    description:
      "From office lunches to weddings, festivals, and corporate events. Bulk pricing from $2.25/empanada for 100+ units.",
    cta: "Request a Quote",
    ctaHref: "mailto:richard.porras@realempanada.com?subject=Catering%20Inquiry",
    ctaExternal: false,
    detail: "100+ units · Custom menus",
    accentColor: "oklch(0.42_0.10_150)",
    accentBg: "oklch(0.42_0.10_150)/10",
  },
  {
    icon: Package,
    title: "Wholesale",
    description:
      "Pre-cooked frozen empanadas for grocery, food service, and QSR operators. Sysco Canada partner. Consistent quality at scale.",
    cta: "Contact Us",
    ctaHref: "mailto:richard.porras@realempanada.com?subject=Wholesale%20Inquiry",
    ctaExternal: false,
    detail: "Sysco Canada Partner",
    accentColor: "oklch(0.62_0.14_68)",
    accentBg: "oklch(0.62_0.14_68)/10",
  },
];

export default function WaysToOrderSection() {
  return (
    <section id="ways-to-order" className="bg-[oklch(0.985_0.012_80)] py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-14">
          <span className="section-label block mb-4">How to Enjoy</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.22_0.04_50)] mb-4">
            Four ways to get your empanadas.
          </h2>
          <p className="font-body text-lg text-[oklch(0.42_0.04_55)] max-w-xl mx-auto">
            However you like your food — we've built a way to get it to you.
          </p>
        </div>

        {/* Channel cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {channels.map((channel, index) => {
            const Icon = channel.icon;
            return (
              <div
                key={index}
                className="bg-[oklch(1_0.008_80)] rounded-2xl p-6 border border-[oklch(0.88_0.02_75)] hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col group"
              >
                {/* Top accent line */}
                <div
                  className="h-1 -mx-6 -mt-6 mb-6 rounded-t-2xl"
                  style={{ background: `oklch(${channel.accentColor})` }}
                />

                {/* Icon */}
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `oklch(${channel.accentBg})` }}
                >
                  <Icon className="h-6 w-6" style={{ color: `oklch(${channel.accentColor})` }} />
                </div>

                {/* Content */}
                <h3 className="font-display text-xl font-bold text-[oklch(0.22_0.04_50)] mb-2">
                  {channel.title}
                </h3>
                <p className="font-body text-sm text-[oklch(0.45_0.04_55)] leading-relaxed mb-4 flex-1">
                  {channel.description}
                </p>

                {/* Detail */}
                <p className="font-label text-xs font-600 text-[oklch(0.52_0.04_60)] uppercase tracking-wide mb-4">
                  {channel.detail}
                </p>

                {/* CTA */}
                <a
                  href={channel.ctaHref}
                  target={channel.ctaExternal ? "_blank" : undefined}
                  rel={channel.ctaExternal ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-1.5 font-label text-sm font-700 uppercase tracking-wide transition-colors"
                  style={{ color: `oklch(${channel.accentColor})` }}
                >
                  {channel.cta}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            );
          })}
        </div>

        {/* GTA Delivery callout */}
        <div className="mt-10 bg-[oklch(0.22_0.04_50)] rounded-2xl p-6 lg:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-xl font-bold text-[oklch(0.985_0.012_80)] mb-1">
              GTA Delivery Available
            </h3>
            <p className="font-body text-[oklch(0.75_0.02_80)] text-sm">
              Frozen or hot & fresh for special events. Call or text to place a GTA delivery order.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 flex-shrink-0">
            <a
              href="tel:+14165754421"
              className="inline-flex items-center gap-2 bg-[oklch(0.65_0.13_72)] text-[oklch(0.18_0.04_50)] font-label font-700 text-sm uppercase tracking-wide px-5 py-3 rounded-lg hover:bg-[oklch(0.70_0.12_74)] transition-colors"
            >
              <Phone className="h-4 w-4" />
              (416) 575-4421
            </a>
            <a
              href="https://maps.google.com/?q=4190+Steeles+Ave+West+Unit+B9+Woodbridge+ON"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[oklch(0.65_0.13_72)] text-[oklch(0.65_0.13_72)] font-label font-700 text-sm uppercase tracking-wide px-5 py-3 rounded-lg hover:bg-[oklch(0.65_0.13_72)/10] transition-colors"
            >
              <MapPin className="h-4 w-4" />
              Get Directions
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
