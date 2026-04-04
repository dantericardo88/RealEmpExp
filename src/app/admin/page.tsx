import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users, Package, ShoppingCart, DollarSign,
  AlertTriangle, LifeBuoy, TrendingUp, Activity
} from "lucide-react";

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Fetch aggregate stats
  const [
    { count: totalSubscribers },
    { count: activeSubscribers },
    { count: pendingOrders },
    { count: openTickets },
    { count: totalProducts },
    { count: lowStockItems },
  ] = await Promise.all([
    supabase.from("subscriptions").select("*", { count: "exact", head: true }),
    supabase.from("subscriptions").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("support_tickets").select("*", { count: "exact", head: true }).in("status", ["new", "triaged", "assigned"]),
    supabase.from("products").select("*", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("menu_items").select("*", { count: "exact", head: true }).eq("is_low_stock", true),
  ]);

  // Recent orders
  const { data: recentOrders } = await supabase
    .from("orders")
    .select("*, profiles:user_id(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(5);

  const stats = [
    { label: "Total Subscribers", value: totalSubscribers ?? 0, icon: Users, color: "bg-blue-100 text-blue-600" },
    { label: "Active Subscribers", value: activeSubscribers ?? 0, icon: TrendingUp, color: "bg-green-500/15 text-green-400" },
    { label: "Pending Orders", value: pendingOrders ?? 0, icon: ShoppingCart, color: "bg-brand-500/15 text-brand-500" },
    { label: "Open Tickets", value: openTickets ?? 0, icon: LifeBuoy, color: "bg-red-100 text-red-600" },
    { label: "Active Products", value: totalProducts ?? 0, icon: Package, color: "bg-purple-100 text-purple-600" },
    { label: "Low Stock Items", value: lowStockItems ?? 0, icon: AlertTriangle, color: "bg-amber-500/15 text-amber-400" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-warm-500">Operations overview and quick actions</p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1">
          <Activity className="h-3 w-3" /> Live
        </Badge>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-warm-500">{stat.label}</p>
                <p className="text-2xl font-bold text-warm-900">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent orders */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {!recentOrders?.length ? (
            <p className="py-4 text-center text-sm text-warm-400">No orders yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-warm-100">
                    <th className="pb-3 text-left font-medium text-warm-500">Order ID</th>
                    <th className="pb-3 text-left font-medium text-warm-500">Customer</th>
                    <th className="pb-3 text-left font-medium text-warm-500">Date</th>
                    <th className="pb-3 text-left font-medium text-warm-500">Status</th>
                    <th className="pb-3 text-right font-medium text-warm-500">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-warm-50">
                      <td className="py-3 font-mono text-xs">{order.id.slice(0, 8)}</td>
                      <td className="py-3">{(order as unknown as { profiles: { full_name: string; email: string } }).profiles?.full_name ?? "Unknown"}</td>
                      <td className="py-3 text-warm-500">{new Date(order.delivery_date).toLocaleDateString()}</td>
                      <td className="py-3">
                        <Badge variant={order.status === "delivered" ? "success" : "secondary"}>
                          {order.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right font-medium">
                        ${(order.total_cents / 100).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
