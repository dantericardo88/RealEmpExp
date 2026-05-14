/**
 * Footer — Real Empanada
 * Design: Espresso brown background, warm ivory text
 * Includes: Google Maps embed, contact info, hours, links
 */

import { Link } from "wouter";
import { Instagram, Facebook, MapPin, Phone, Mail, Clock } from "lucide-react";
import { MapView } from "@/components/Map";
import { useRef } from "react";

const LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/logo-stacked-light_38071f42.png";

const hours = [
  { day: "Monday – Friday", time: "11:00 AM – 7:00 PM" },
  { day: "Saturday", time: "11:00 AM – 6:00 PM" },
  { day: "Sunday", time: "Closed" },
];

const quickLinks = [
  { href: "/menu", label: "Our Menu" },
  { href: "/about", label: "Our Story" },
  { href: "/catering", label: "Catering & Events" },
  { href: "/subscribe", label: "Subscribe & Save" },
  { href: "/order", label: "Order Online" },
];

const orderLinks = [
  { href: "https://www.ubereats.com/ca/store/real-empanada", label: "UberEats", external: true },
  { href: "https://www.doordash.com/store/real-empanada", label: "DoorDash", external: true },
  { href: "https://www.skipthedishes.com/real-empanada", label: "SkipTheDishes", external: true },
  { href: "https://www.ritual.co/order/real-empanada", label: "Ritual", external: true },
  { href: "mailto:richard.porras@realempanada.com?subject=Wholesale%20Inquiry", label: "Wholesale Inquiry", external: false },
];

function MapSection() {
  const markerRef = useRef<google.maps.Marker | null>(null);

  const handleMapReady = (map: google.maps.Map) => {
    const location = { lat: 43.7891, lng: -79.5547 };
    map.setCenter(location);
    map.setZoom(15);

    // Add marker
    markerRef.current = new google.maps.Marker({
      position: location,
      map,
      title: "Real Empanada — 4190 Steeles Ave W, Unit B9",
      animation: google.maps.Animation.DROP,
    });

    // Info window
    const infoWindow = new google.maps.InfoWindow({
      content: `
        <div style="font-family: sans-serif; padding: 4px 8px 8px;">
          <div style="font-weight: 700; font-size: 14px; color: #1C1008; margin-bottom: 4px;">Real Empanada</div>
          <div style="font-size: 12px; color: #5C3D1E;">4190 Steeles Ave W, Unit B9</div>
          <div style="font-size: 12px; color: #5C3D1E;">Woodbridge, ON L4L 3S8</div>
          <a href="https://maps.google.com/?q=4190+Steeles+Ave+West+Unit+B9+Woodbridge+ON" 
             target="_blank" 
             style="font-size: 12px; color: #C8860A; text-decoration: none; display: block; margin-top: 6px;">
            Get Directions →
          </a>
        </div>
      `,
    });

    markerRef.current.addListener("click", () => {
      infoWindow.open(map, markerRef.current!);
    });

    // Open info window by default
    infoWindow.open(map, markerRef.current);
  };

  return (
    <div className="w-full h-64 rounded-xl overflow-hidden border border-[oklch(0.30_0.04_50)]">
      <MapView onMapReady={handleMapReady} className="w-full h-full" />
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[oklch(0.22_0.04_50)] text-[oklch(0.85_0.01_80)]">

      {/* Map section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-4">
        <h3 className="font-label text-xs font-700 uppercase tracking-[0.15em] text-[oklch(0.65_0.13_72)] mb-4">
          Find Us
        </h3>
        <MapSection />
        <p className="text-xs text-[oklch(0.55_0.02_70)] mt-2 text-center">
          4190 Steeles Ave W, Unit B9 · Woodbridge, ON L4L 3S8 ·{" "}
          <a
            href="https://maps.google.com/?q=4190+Steeles+Ave+West+Unit+B9+Woodbridge+ON"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[oklch(0.65_0.13_72)] hover:text-[oklch(0.75_0.13_72)] underline"
          >
            Get Directions
          </a>
        </p>
      </div>

      {/* Main footer content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">

          {/* Brand column */}
          <div className="lg:col-span-1">
            <img
              src={LOGO_URL}
              alt="Real Empanada"
              className="h-20 w-auto mb-5"
            />
            <p className="font-body text-sm text-[oklch(0.70_0.02_80)] leading-relaxed mb-6">
              Authentic Colombian empanadas. Hand-crafted fresh daily. Three generations of family recipe.
              Gluten-free. Halal certified.
            </p>
            {/* Social links */}
            <div className="flex gap-3">
              <a
                href="https://www.instagram.com/realempanadaco/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-lg bg-[oklch(0.30_0.04_50)] flex items-center justify-center hover:bg-[oklch(0.65_0.13_72)] transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4 text-[oklch(0.85_0.01_80)]" />
              </a>
              <a
                href="https://www.facebook.com/realempanadaco"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-lg bg-[oklch(0.30_0.04_50)] flex items-center justify-center hover:bg-[oklch(0.65_0.13_72)] transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4 text-[oklch(0.85_0.01_80)]" />
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-label text-xs font-700 uppercase tracking-[0.15em] text-[oklch(0.65_0.13_72)] mb-5">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-body text-sm text-[oklch(0.70_0.02_80)] hover:text-[oklch(0.85_0.01_80)] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Order links */}
          <div>
            <h3 className="font-label text-xs font-700 uppercase tracking-[0.15em] text-[oklch(0.65_0.13_72)] mb-5">
              Order Online
            </h3>
            <ul className="space-y-3">
              {orderLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                    className="font-body text-sm text-[oklch(0.70_0.02_80)] hover:text-[oklch(0.85_0.01_80)] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Hours */}
          <div>
            <h3 className="font-label text-xs font-700 uppercase tracking-[0.15em] text-[oklch(0.65_0.13_72)] mb-5">
              Visit Us
            </h3>
            <div className="space-y-4">
              <div className="flex gap-3">
                <MapPin className="h-4 w-4 text-[oklch(0.65_0.13_72)] flex-shrink-0 mt-0.5" />
                <div>
                  <a
                    href="https://maps.google.com/?q=4190+Steeles+Ave+West+Unit+B9+Woodbridge+ON"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-body text-sm text-[oklch(0.70_0.02_80)] hover:text-[oklch(0.85_0.01_80)] transition-colors leading-relaxed"
                  >
                    4190 Steeles Ave West<br />
                    Unit B9, Woodbridge, ON<br />
                    L4L 3S8
                  </a>
                </div>
              </div>
              <div className="flex gap-3">
                <Phone className="h-4 w-4 text-[oklch(0.65_0.13_72)] flex-shrink-0 mt-0.5" />
                <a
                  href="tel:+14165754421"
                  className="font-body text-sm text-[oklch(0.70_0.02_80)] hover:text-[oklch(0.85_0.01_80)] transition-colors"
                >
                  (416) 575-4421
                </a>
              </div>
              <div className="flex gap-3">
                <Mail className="h-4 w-4 text-[oklch(0.65_0.13_72)] flex-shrink-0 mt-0.5" />
                <a
                  href="mailto:richard.porras@realempanada.com"
                  className="font-body text-sm text-[oklch(0.70_0.02_80)] hover:text-[oklch(0.85_0.01_80)] transition-colors"
                >
                  richard.porras@realempanada.com
                </a>
              </div>
              <div className="flex gap-3">
                <Clock className="h-4 w-4 text-[oklch(0.65_0.13_72)] flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  {hours.map((h) => (
                    <p key={h.day} className="font-body text-sm text-[oklch(0.70_0.02_80)]">
                      <span className="text-[oklch(0.85_0.01_80)]">{h.day}:</span> {h.time}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-[oklch(0.30_0.04_50)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-body text-xs text-[oklch(0.55_0.02_70)]">
            © {new Date().getFullYear()} Real Empanada Corporation. All rights reserved.
          </p>
          <div className="flex gap-4 flex-wrap">
            <Link href="/privacy" className="font-body text-xs text-[oklch(0.55_0.02_70)] hover:text-[oklch(0.75_0.02_80)] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="font-body text-xs text-[oklch(0.55_0.02_70)] hover:text-[oklch(0.75_0.02_80)] transition-colors">
              Terms of Service
            </Link>
            <span className="font-label text-xs font-600 uppercase tracking-wide text-[oklch(0.65_0.13_72)]">
              Eat Good · Live Royal
            </span>
          </div>
        </div>
      </div>

    </footer>
  );
}
