"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, User, LogOut, Settings, ShoppingBag, CreditCard, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  user: { email: string; full_name: string | null } | null;
}

export function Header({ user }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-warm-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white font-bold text-lg">
            R
          </div>
          <span className="text-lg font-bold text-warm-900 hidden sm:block">
            Real Empanada
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {user ? (
            <>
              <Link href="/dashboard" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-warm-900 rounded-md hover:bg-warm-50">
                Dashboard
              </Link>
              <Link href="/menu" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-warm-900 rounded-md hover:bg-warm-50">
                This Week&apos;s Menu
              </Link>
              <Link href="/box" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-warm-900 rounded-md hover:bg-warm-50">
                My Box
              </Link>
              <Link href="/deliveries" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-warm-900 rounded-md hover:bg-warm-50">
                Deliveries
              </Link>
            </>
          ) : (
            <>
              <Link href="/#how-it-works" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-warm-900 rounded-md hover:bg-warm-50">
                How It Works
              </Link>
              <Link href="/#plans" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-warm-900 rounded-md hover:bg-warm-50">
                Plans
              </Link>
              <Link href="/menu" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-warm-900 rounded-md hover:bg-warm-50">
                Menu
              </Link>
              <Link href="/about" className="px-3 py-2 text-sm font-medium text-warm-600 hover:text-warm-900 rounded-md hover:bg-warm-50">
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
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-warm-700 hover:bg-warm-50"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-sm font-semibold">
                  {(user.full_name?.[0] ?? user.email[0]).toUpperCase()}
                </div>
                <span className="hidden sm:block">{user.full_name ?? user.email}</span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-warm-200 bg-white py-2 shadow-lg">
                  <Link href="/account" className="flex items-center gap-3 px-4 py-2 text-sm text-warm-700 hover:bg-warm-50" onClick={() => setProfileOpen(false)}>
                    <User className="h-4 w-4" /> Account
                  </Link>
                  <Link href="/account/preferences" className="flex items-center gap-3 px-4 py-2 text-sm text-warm-700 hover:bg-warm-50" onClick={() => setProfileOpen(false)}>
                    <Settings className="h-4 w-4" /> Preferences
                  </Link>
                  <Link href="/account/billing" className="flex items-center gap-3 px-4 py-2 text-sm text-warm-700 hover:bg-warm-50" onClick={() => setProfileOpen(false)}>
                    <CreditCard className="h-4 w-4" /> Billing
                  </Link>
                  <Link href="/account/referrals" className="flex items-center gap-3 px-4 py-2 text-sm text-warm-700 hover:bg-warm-50" onClick={() => setProfileOpen(false)}>
                    <Gift className="h-4 w-4" /> Referrals
                  </Link>
                  <Link href="/support" className="flex items-center gap-3 px-4 py-2 text-sm text-warm-700 hover:bg-warm-50" onClick={() => setProfileOpen(false)}>
                    <ShoppingBag className="h-4 w-4" /> Support
                  </Link>
                  <div className="my-1 border-t border-warm-100" />
                  <form action="/api/auth/signout" method="POST">
                    <button className="flex w-full items-center gap-3 px-4 py-2 text-sm text-error-600 hover:bg-red-50">
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">Log In</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Get Started</Button>
              </Link>
            </div>
          )}

          {/* Mobile toggle */}
          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <nav className="border-t border-warm-100 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {user ? (
              <>
                <Link href="/dashboard" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-50" onClick={() => setMobileOpen(false)}>Dashboard</Link>
                <Link href="/menu" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-50" onClick={() => setMobileOpen(false)}>This Week&apos;s Menu</Link>
                <Link href="/box" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-50" onClick={() => setMobileOpen(false)}>My Box</Link>
                <Link href="/deliveries" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-50" onClick={() => setMobileOpen(false)}>Deliveries</Link>
              </>
            ) : (
              <>
                <Link href="/#how-it-works" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-50" onClick={() => setMobileOpen(false)}>How It Works</Link>
                <Link href="/#plans" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-50" onClick={() => setMobileOpen(false)}>Plans</Link>
                <Link href="/menu" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-50" onClick={() => setMobileOpen(false)}>Menu</Link>
                <Link href="/about" className="px-3 py-2 text-sm font-medium text-warm-700 rounded-md hover:bg-warm-50" onClick={() => setMobileOpen(false)}>Our Story</Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
