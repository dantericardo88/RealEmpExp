import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Truck, Package, Clock, SkipForward, CheckCircle2, XCircle } from "lucide-react";
import { SkipButton, ReportIssueButton } from "@/components/deliveries/delivery-actions";
import type { OrderStatus } from "@/types/database";

const statusDisplay: Record<OrderStatus, { label: string; variant: "default" | "success" | "warning" | "destructive" | "secondary" | "outline"; icon: typeof CheckCircle2 }> = {
  pending: { label: "Pending", variant: "secondary", icon: Clock },
  prepared: { label: "Prepared", variant: "default", icon: Package },
  out_for_delivery: { label: "Out for Delivery", variant: "warning", icon: Truck },
  delivered: { label: "Delivered", variant: "success", icon: CheckCircle2 },
  failed: { label: "Failed", variant: "destructive", icon: XCircle },
  skipped: { label: "Skipped", variant: "outline", icon: SkipForward },
};

/* Pickup-aware label override. The status enum is shared; the meaning
 * of "delivered" / "prepared" is different when the order is a pickup. */
function pickupLabel(status: string, orderType: string): string | null {
  if (orderType !== "pickup") return null;
  if (status === "delivered") return "Picked Up";
  if (status === "prepared") return "Ready for Pickup";
  return null;
}

export default async function DeliveriesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("delivery_date", { ascending: false })
    .limit(20);

  const upcoming = orders?.filter((o) => ["pending", "prepared", "out_for_delivery"].includes(o.status)) ?? [];
  const past = orders?.filter((o) => ["delivered", "failed", "skipped"].includes(o.status)) ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-warm-900">Your Deliveries</h1>
        <p className="mt-1 text-sm text-warm-500">Track what&apos;s coming and revisit past boxes</p>
      </div>

      {/* Upcoming */}
      <div>
        <h2 className="text-lg font-semibold text-warm-900 mb-4">Upcoming</h2>
        <div className="space-y-3">
          {upcoming.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <Truck className="mx-auto h-8 w-8 text-warm-300" />
                <p className="mt-2 text-sm text-warm-400">No upcoming deliveries — your next one will appear here</p>
              </CardContent>
            </Card>
          ) : (
            upcoming.map((order) => {
              const display = statusDisplay[order.status as OrderStatus];
              const Icon = display.icon;
              const isPickup = order.order_type === "pickup";
              const whenLabel = isPickup
                ? new Date(order.pickup_at as string).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" })
                : formatDate(order.delivery_date);
              const badgeLabel = pickupLabel(order.status, order.order_type) ?? display.label;
              return (
                <Card key={order.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/15 text-brand-500">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-medium text-warm-900">
                          {isPickup ? `Pickup · ${whenLabel}` : whenLabel}
                        </p>
                        <p className="text-sm text-warm-500">{formatCurrency(order.total_cents)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={display.variant}>{badgeLabel}</Badge>
                      {!isPickup && order.status === "pending" && !order.is_locked && (
                        <SkipButton orderId={order.id} />
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>

      {/* Past */}
      <div>
        <h2 className="text-lg font-semibold text-warm-900 mb-4">Past Deliveries</h2>
        <div className="space-y-3">
          {past.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <Package className="mx-auto h-8 w-8 text-warm-300" />
                <p className="mt-2 text-sm text-warm-400">Your delivery history will show up here after your first box</p>
              </CardContent>
            </Card>
          ) : (
            past.map((order) => {
              const display = statusDisplay[order.status as OrderStatus];
              const Icon = display.icon;
              const isPickup = order.order_type === "pickup";
              const whenLabel = isPickup && order.pickup_at
                ? new Date(order.pickup_at as string).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" })
                : formatDate(order.delivery_date);
              const badgeLabel = pickupLabel(order.status, order.order_type) ?? display.label;
              return (
                <Card key={order.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-warm-100 text-warm-400">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-medium text-warm-900">
                          {isPickup ? `Pickup · ${whenLabel}` : whenLabel}
                        </p>
                        <p className="text-sm text-warm-500">{formatCurrency(order.total_cents)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={display.variant}>{badgeLabel}</Badge>
                      {order.status === "failed" && (
                        <ReportIssueButton orderId={order.id} />
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
