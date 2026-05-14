import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Package, ShoppingBag, Crown, TicketIcon, TrendingUp, ChevronRight } from "lucide-react";
import AdminLayout from "@/components/layout/AdminLayout";

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { data: stats, isLoading } = trpc.admin.stats.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const navItems = [
    { icon: Package, label: "Products", path: "/admin/products", desc: "Manage menu items & availability" },
    { icon: ShoppingBag, label: "Orders", path: "/admin/orders", desc: "View & update order status" },
    { icon: Crown, label: "Subscriptions", path: "/admin/subscriptions", desc: "Manage active subscribers" },
    { icon: TicketIcon, label: "Support Tickets", path: "/admin/tickets", desc: "Respond to customer inquiries" },
  ];

  return (
    <AdminLayout title="Dashboard">
      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Users, label: "Total Users", value: isLoading ? "…" : (stats?.totalUsers ?? 0), color: "text-blue-600", bg: "bg-blue-50" },
          { icon: Crown, label: "Active Subs", value: isLoading ? "…" : (stats?.activeSubscriptions ?? 0), color: "text-amber-600", bg: "bg-amber-50" },
          { icon: ShoppingBag, label: "Total Orders", value: isLoading ? "…" : (stats?.totalOrders ?? 0), color: "text-green-600", bg: "bg-green-50" },
          { icon: TicketIcon, label: "Open Tickets", value: isLoading ? "…" : (stats?.openTickets ?? 0), color: "text-red-600", bg: "bg-red-50" },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <Card key={label} className="bg-white border-amber-100 shadow-sm">
            <CardContent className="p-5">
              <div className={`w-9 h-9 ${bg} rounded-lg flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div className="text-2xl font-bold text-[#1C1008]">{value}</div>
              <div className="text-xs text-[#8B6914] mt-0.5">{label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue Overview */}
      {stats && (
        <Card className="mb-8 bg-white border-amber-100 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-[#1C1008] flex items-center gap-2 text-base">
              <TrendingUp className="w-4 h-4 text-amber-600" /> Revenue Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <div className="text-xs text-[#8B6914] mb-1 font-medium uppercase tracking-wide">Weekly Recurring</div>
                <div className="text-2xl font-bold text-[#1C1008]">
                  ${((stats as any).weeklyRecurringRevenue ?? 0).toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#8B6914] mb-1 font-medium uppercase tracking-wide">Email Subscribers</div>
                <div className="text-2xl font-bold text-[#1C1008]">{(stats as any).emailSubscribers ?? 0}</div>
              </div>
              <div>
                <div className="text-xs text-[#8B6914] mb-1 font-medium uppercase tracking-wide">Products Listed</div>
                <div className="text-2xl font-bold text-[#1C1008]">{(stats as any).totalProducts ?? 0}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Navigation Cards */}
      <h2 className="font-playfair text-lg font-bold text-[#1C1008] mb-4">Quick Access</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {navItems.map(({ icon: Icon, label, path, desc }) => (
          <button
            key={path}
            onClick={() => navigate(path)}
            className="flex items-center justify-between p-5 bg-white border border-amber-100 rounded-xl hover:border-amber-300 hover:shadow-md transition-all text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                <Icon className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="font-semibold text-[#1C1008]">{label}</div>
                <div className="text-sm text-[#8B6914]">{desc}</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-amber-400" />
          </button>
        ))}
      </div>
    </AdminLayout>
  );
}
