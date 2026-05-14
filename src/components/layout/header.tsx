"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X, User, LogOut, Settings, ShoppingBag, CreditCard, Gift, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  user: { email: string; full_name: string | null } | null;
}

export function Header({ user }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <>
      {/* Top info bar — espresso dark, hidden on mobile */}
      <div className="hidden sm:block bg-warm-900 border-b border-warm-800">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 py-2">
          <a
            href="https://maps.app.goo.gl/poDELWKobkaiQC6H9"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-warm-300 hover:text-brand-400 transition-colors"
          >
            <MapPin className="h-3 w-3 flex-shrink-0" />
            4190 Steeles Ave W, Unit B9 · Woodbridge, ON
          </a>
          <span className="text-xs text-warm-500">
            Mon–Fri 11AM–7PM&nbsp;&middot;&nbsp;Sat 11AM–6PM&nbsp;&middot;&nbsp;Sun Closed
          </span>
          <a
            href="tel:+14165754421"
            className="flex items-center gap-1.5 text-xs text-warm-300 hover:text-brand-400 transition-colors"
          >
            <Phone className="h-3 w-3 flex-shrink-0" />
            (416) 575-4421
          </a>
        </div>
      </div>

      {/* Main nav — warm ivory bg */}
      <header className="sticky top-0 z-40 border-b border-warm-200 bg-warm-50/95 backdrop-blur supports-[backdrop-filter]:bg-warm-50/80 shadow-sm">
      <div className="mx-auto flex h-16 md:h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo — light version for ivory background */}
        <Link href={user ? "/dashboard" : "/"} className="flex items-center">
          <Image
            src="/brand/logo-horizontal-light.png"
            alt="Real Empanada — Eat Good · Live Royal"
            width={200}
            height={50}
            className="h-10 md:h-12 w-auto"
            priority
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {user ? (
            <>
              <Link href="/dashboard" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-brand-400 rounded-md hover:bg-warm-200 transition-colors">
                Dashboard
              </Link>
              <Link href="/menu" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-brand-400 rounded-md hover:bg-warm-200 transition-colors">
                This Week&apos;s Menu
              </Link>
              <Link href="/box" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-brand-400 rounded-md hover:bg-warm-200 transition-colors">
                My Box
              </Link>
              <Link href="/deliveries" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-brand-400 rounded-md hover:bg-warm-200 transition-colors">
                Deliveries
              </Link>
            </>
          ) : (
            <>
              <Link href="/menu" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-brand-400 rounded-md hover:bg-warm-200 transition-colors">
                Menu
              </Link>
              <Link href="/#ways-to-order" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-brand-400 rounded-md hover:bg-warm-200 transition-colors">
                Order
              </Link>
              <Link href="/catering" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-brand-400 rounded-md hover:bg-warm-200 transition-colors">
                Catering
              </Link>
              <Link href="/wholesale" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-brand-400 rounded-md hover:bg-warm-200 transition-colors">
                Wholesale
              </Link>
              <Link href="/events" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-brand-400 rounded-md hover:bg-warm-200 transition-colors">
                Find Us
              </Link>
              <Link href="/#subscribe" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-brand-400 rounded-md hover:bg-warm-200 transition-colors">
                Subscribe
              </Link>
              <Link href="/about" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-brand-400 rounded-md hover:bg-warm-200 transition-colors">
                Our Story
              </Link>
            </>
          )}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-warm-700 hover:bg-warm-200 transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/20 text-brand-400 text-sm font-semibold">
                  {(user.full_name?.[0] ?? user.email[0]).toUpperCase()}
                </div>
                <span className="hidden sm:block">{user.full_name ?? user.email}</span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-warm-200 bg-warm-100 py-2 shadow-lg shadow-black/40">
                  <Link href="/account" className="flex items-center gap-3 px-4 py-2 text-sm text-warm-700 hover:bg-warm-200 hover:text-brand-400" onClick={() => setProfileOpen(false)}>
                    <User className="h-4 w-4" /> Account
                  </Link>
                  <Link href="/account/preferences" className="flex items-center gap-3 px-4 py-2 text-sm text-warm-700 hover:bg-warm-200 hover:text-brand-400" onClick={() => setProfileOpen(false)}>
                    <Settings className="h-4 w-4" /> Preferences
                  </Link>
                  <Link href="/account/billing" className="flex items-center gap-3 px-4 py-2 text-sm text-warm-700 hover:bg-warm-200 hover:text-brand-400" onClick={() => setProfileOpen(false)}>
                    <CreditCard className="h-4 w-4" /> Billing
                  </Link>
                  <Link href="/account/referrals" className="flex items-center gap-3 px-4 py-2 text-sm text-warm-700 hover:bg-warm-200 hover:text-brand-400" onClick={() => setProfileOpen(false)}>
                    <Gift className="h-4 w-4" /> Referrals
                  </Link>
                  <Link href="/support" className="flex items-center gap-3 px-4 py-2 text-sm text-warm-700 hover:bg-warm-200 hover:text-brand-400" onClick={() => setProfileOpen(false)}>
                    <ShoppingBag className="h-4 w-4" /> Support
                  </Link>
                  <div className="my-1 border-t border-warm-200" />
                  <form action="/api/auth/signout" method="POST">
                    <button className="flex w-full items-center gap-3 px-4 py-2 text-sm text-error-500 hover:bg-warm-200">
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-warm-600 hover:text-brand-400">Log In</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Get Started</Button>
              </Link>
            </div>
          )}

          {/* Mobile toggle */}
          <button className="md:hidden p-2 text-warm-600" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <nav className="border-t border-warm-200 bg-warm-100 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {user ? (
              <>
                <Link href="/dashboard" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-200 hover:text-brand-400" onClick={() => setMobileOpen(false)}>Dashboard</Link>
                <Link href="/menu" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-200 hover:text-brand-400" onClick={() => setMobileOpen(false)}>This Week&apos;s Menu</Link>
                <Link href="/box" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-200 hover:text-brand-400" onClick={() => setMobileOpen(false)}>My Box</Link>
                <Link href="/deliveries" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-200 hover:text-brand-400" onClick={() => setMobileOpen(false)}>Deliveries</Link>
              </>
            ) : (
              <>
                <Link href="/menu" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-200 hover:text-brand-400" onClick={() => setMobileOpen(false)}>Menu</Link>
                <Link href="/#ways-to-order" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-200 hover:text-brand-400" onClick={() => setMobileOpen(false)}>Order</Link>
                <Link href="/catering" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-200 hover:text-brand-400" onClick={() => setMobileOpen(false)}>Catering</Link>
                <Link href="/wholesale" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-200 hover:text-brand-400" onClick={() => setMobileOpen(false)}>Wholesale</Link>
                <Link href="/events" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-200 hover:text-brand-400" onClick={() => setMobileOpen(false)}>Find Us</Link>
                <Link href="/#subscribe" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-200 hover:text-brand-400" onClick={() => setMobileOpen(false)}>Subscribe</Link>
                <Link href="/about" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-200 hover:text-brand-400" onClick={() => setMobileOpen(false)}>Our Story</Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
    </>
  );
}
