import { useAuth } from "@/_core/hooks/useAuth";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  MessageSquare,
  Tag,
  LogOut,
  Crown,
  ChevronRight,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: Users },
  { href: "/admin/tickets", label: "Support Tickets", icon: MessageSquare },
];

const LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/logo-horizontal-light_1383c358.png";

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
}

export default function AdminLayout({ children, title }: AdminLayoutProps) {
  const { user, isAuthenticated, loading } = useAuth();
  const [location] = useLocation();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => { window.location.href = "/"; },
    onError: () => toast.error("Logout failed"),
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FEFAF4] flex items-center justify-center">
        <div className="text-center">
          <Crown className="w-8 h-8 text-amber-500 mx-auto mb-3 animate-pulse" />
          <p className="text-[#8B6914]">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#FEFAF4] flex items-center justify-center">
        <div className="text-center max-w-sm p-8">
          <Crown className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="font-playfair text-2xl font-bold text-[#1C1008] mb-2">Admin Access Required</h2>
          <p className="text-[#8B6914] mb-6">You need admin privileges to access this area.</p>
          <a href="/" className="bg-[#C8860A] text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-[#A06A08] transition-colors">
            Return to Homepage
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F3ED] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1C1008] text-white flex flex-col flex-shrink-0">
        {/* Logo */}
        <div className="p-5 border-b border-white/10">
          <a href="/">
            <img src={LOGO_URL} alt="Real Empanada" className="h-8 w-auto" />
          </a>
          <div className="mt-2 text-xs text-amber-400 font-semibold uppercase tracking-wider">Admin Panel</div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = location === href || (href !== "/admin" && location.startsWith(href));
            return (
              <Link key={href} href={href}>
                <a className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-amber-500/20 text-amber-400"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}>
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {label}
                  {isActive && <ChevronRight className="w-3 h-3 ml-auto" />}
                </a>
              </Link>
            );
          })}
        </nav>

        {/* User info + logout */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
              <Crown className="w-4 h-4 text-amber-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-white truncate">{user?.name ?? "Admin"}</div>
              <div className="text-xs text-amber-400">Administrator</div>
            </div>
          </div>
          <button
            onClick={() => logoutMutation.mutate()}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
          <a href="/" className="flex items-center gap-2 w-full px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition-colors mt-1">
            ← Back to Website
          </a>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-amber-100 px-6 py-4 flex items-center justify-between">
          <h1 className="font-playfair text-xl font-bold text-[#1C1008]">{title}</h1>
          <div className="flex items-center gap-2 text-sm text-[#8B6914]">
            <Tag className="w-4 h-4" />
            Real Empanada Admin
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 p-6 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
