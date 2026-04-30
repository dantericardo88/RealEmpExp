"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, UtensilsCrossed, Package, Truck,
  User, Settings, CreditCard, Gift, LifeBuoy, ChefHat
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/menu", label: "Browse Menu", icon: UtensilsCrossed },
  { href: "/box", label: "Build Your Box", icon: Package },
  { href: "/deliveries", label: "Deliveries", icon: Truck },
  { href: "/dashboard/catering", label: "My Catering", icon: ChefHat },
  { type: "separator" as const },
  { href: "/account", label: "Your Account", icon: User },
  { href: "/account/preferences", label: "Taste Profile", icon: Settings },
  { href: "/account/billing", label: "Billing", icon: CreditCard },
  { href: "/account/referrals", label: "Share the Love", icon: Gift },
  { href: "/support", label: "Help", icon: LifeBuoy },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:border-r lg:border-warm-200 lg:bg-warm-100 lg:shadow-sm">
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item, i) => {
          if ("type" in item) {
            return <div key={i} className="my-3 border-t border-warm-100" />;
          }
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-500/15 text-brand-400"
                  : "text-warm-600 hover:bg-warm-200 hover:text-warm-900"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
