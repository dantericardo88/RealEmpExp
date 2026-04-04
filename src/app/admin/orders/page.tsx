import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ShoppingCart } from "lucide-react";
import { ManageOrderButton } from "@/components/admin/order-actions";
import type { OrderStatus } from "@/types/database";

const statusVariant: Record<OrderStatus, "default" | "success" | "warning" | "destructive" | "secondary" | "outline"> = {
  pending: "secondary",
  prepared: "default",
  out_for_delivery: "warning",
  delivered: "success",
  failed: "destructive",
  skipped: "outline",
};

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("*, profiles:user_id(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">Orders</h1>
          <p className="mt-1 text-sm text-warm-500">Manage and track all orders</p>
        </div>
        <div />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-warm-100 bg-warm-200">
                  <th className="p-4 text-left font-medium text-warm-500">Order</th>
                  <th className="p-4 text-left font-medium text-warm-500">Customer</th>
                  <th className="p-4 text-left font-medium text-warm-500">Delivery Date</th>
                  <th className="p-4 text-left font-medium text-warm-500">Status</th>
                  <th className="p-4 text-right font-medium text-warm-500">Total</th>
                  <th className="p-4 text-right font-medium text-warm-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {!orders?.length ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-warm-400">
                      <ShoppingCart className="mx-auto h-8 w-8 text-warm-300" />
                      <p className="mt-2">No orders yet</p>
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const customer = (order as unknown as { profiles: { full_name: string; email: string } }).profiles;
                    return (
                      <tr key={order.id} className="border-b border-warm-200 hover:bg-warm-200">
                        <td className="p-4 font-mono text-xs">{order.id.slice(0, 8)}</td>
                        <td className="p-4">
                          <p className="font-medium">{customer?.full_name ?? "Unknown"}</p>
                          <p className="text-xs text-warm-400">{customer?.email ?? ""}</p>
                        </td>
                        <td className="p-4 text-warm-500">{formatDate(order.delivery_date)}</td>
                        <td className="p-4">
                          <Badge variant={statusVariant[order.status as OrderStatus] ?? "secondary"}>
                            {order.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-right font-medium">{formatCurrency(order.total_cents)}</td>
                        <td className="p-4 text-right">
                          <ManageOrderButton orderId={order.id} currentStatus={order.status} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
