/**
 * Navbar — Real Empanada
 * Design: Royal Kitchen — warm ivory, gold accents, Playfair Display logo
 */

import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Phone, MapPin, User, Crown } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

const LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/logo-horizontal-light_1383c358.png";

const navLinks = [
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "Our Story" },
  { href: "/catering", label: "Catering" },
  { href: "/subscribe", label: "Subscribe" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Top info bar */}
      <div className="bg-[oklch(0.22_0.04_50)] text-[oklch(0.985_0.012_80)] py-2 px-4 text-center text-xs font-label tracking-wide">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-6">
          <a
            href="https://maps.google.com/?q=4190+Steeles+Ave+West+Unit+B9+Woodbridge+ON"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-[oklch(0.72_0.12_75)] transition-colors"
          >
            <MapPin className="h-3 w-3 flex-shrink-0" />
            <span>4190 Steeles Ave W, Unit B9 · Woodbridge, ON</span>
          </a>
          <span className="hidden sm:block text-[oklch(0.65_0.13_72)]">·</span>
          <a
            href="tel:+14165754421"
            className="flex items-center gap-1.5 hover:text-[oklch(0.72_0.12_75)] transition-colors"
          >
            <Phone className="h-3 w-3 flex-shrink-0" />
            <span>(416) 575-4421</span>
          </a>
        </div>
      </div>

      {/* Main navbar */}
      <nav
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[oklch(0.985_0.012_80)]/95 backdrop-blur-sm shadow-md border-b border-[oklch(0.88_0.02_75)]"
            : "bg-[oklch(0.985_0.012_80)]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
              <img
                src={LOGO_URL}
                alt="Real Empanada — Eat Good · Live Royal"
                className="h-12 md:h-14 w-auto"
              />
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-label font-600 text-sm tracking-wide text-[oklch(0.35_0.04_55)] hover:text-[oklch(0.65_0.13_72)] transition-colors uppercase"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* CTA + mobile toggle */}
            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <Link
                  href={user?.role === "admin" ? "/admin" : "/dashboard"}
                  className="hidden sm:inline-flex items-center gap-1.5 btn-gold text-sm py-2.5 px-5"
                >
                  {user?.role === "admin" ? <Crown className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  {user?.role === "admin" ? "Admin" : "My Account"}
                </Link>
              ) : (
                <a
                  href="https://order.realempanada.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex btn-gold text-sm py-2.5 px-5"
                >
                  Order Now
                </a>
              )}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="md:hidden p-2 rounded-md text-[oklch(0.35_0.04_55)] hover:bg-[oklch(0.94_0.02_80)] transition-colors"
                aria-label="Toggle menu"
              >
                {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden border-t border-[oklch(0.88_0.02_75)] bg-[oklch(0.985_0.012_80)]">
            <div className="px-4 py-4 space-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="block font-label font-600 text-sm tracking-wide uppercase text-[oklch(0.35_0.04_55)] hover:text-[oklch(0.65_0.13_72)] py-2 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-2">
                {isAuthenticated ? (
                  <Link
                    href={user?.role === "admin" ? "/admin" : "/dashboard"}
                    onClick={() => setIsOpen(false)}
                    className="btn-gold w-full justify-center flex items-center gap-1.5"
                  >
                    {user?.role === "admin" ? <Crown className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    {user?.role === "admin" ? "Admin Panel" : "My Account"}
                  </Link>
                ) : (
                  <a
                    href="https://order.realempanada.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gold w-full justify-center"
                  >
                    Order Now
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
