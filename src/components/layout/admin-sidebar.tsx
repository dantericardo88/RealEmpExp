"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Package, UtensilsCrossed, ShoppingCart,
  Users, CreditCard, Gift, LifeBuoy, Activity, ChefHat
} from "lucide-react";
import { cn } from "@/lib/utils";

const adminNav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/catalog", label: "Catalog", icon: Package },
  { href: "/admin/menus", label: "Menus", icon: UtensilsCrossed },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: Users },
  { href: "/admin/catering", label: "Catering Leads", icon: ChefHat },
  { href: "/admin/support", label: "Support Tickets", icon: LifeBuoy },
  { href: "/admin/promotions", label: "Promotions", icon: Gift },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:border-r lg:border-warm-200 lg:bg-warm-100">
      <div className="flex h-16 items-center gap-2 border-b border-warm-200 px-6">
        <Activity className="h-5 w-5 text-brand-500" />
        <span className="text-sm font-bold text-warm-950">Admin Console</span>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {adminNav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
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
      <div className="border-t border-warm-200 p-4">
        <Link href="/dashboard" className="text-xs text-warm-500 hover:text-brand-400">
          Back to Customer View
        </Link>
      </div>
    </aside>
  );
}
