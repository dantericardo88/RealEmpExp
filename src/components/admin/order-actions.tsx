"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { updateOrderStatus, getOrderDetails } from "@/app/actions/admin";
import { formatCurrency } from "@/lib/utils";

/* Status options + labels per order type. Pickup orders skip
 * out_for_delivery (no driver) and rename "delivered" to "Picked Up"
 * since the customer collects in-store. */
const SUBSCRIPTION_STATUSES: { value: string; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "prepared", label: "Prepared" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "failed", label: "Failed" },
  { value: "skipped", label: "Skipped" },
];

const PICKUP_STATUSES: { value: string; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "prepared", label: "Ready for Pickup" },
  { value: "delivered", label: "Picked Up" },
  { value: "failed", label: "Failed" },
];

interface OrderLineItem {
  product_id: string;
  name: string;
  category: string;
  quantity: number;
  unit_price_cents: number;
}

interface OrderDetails {
  order: {
    id: string;
    type: string;
    status: string;
    total_cents: number;
    pickup_at: string | null;
    delivery_date: string | null;
    line_items: OrderLineItem[];
  };
  customer: { email: string; full_name: string | null; phone: string | null } | null;
  subscription: { plan_size: number; cadence: string; status: string } | null;
  empanadas: { product_id: string; name: string; quantity: number; category: string }[];
  payment: { amount_cents: number; status: string; stripe_session_id: string | null; stripe_invoice_id: string | null; paid_at: string | null } | null;
}

export function ManageOrderButton({ orderId, currentStatus, orderType }: {
  orderId: string;
  currentStatus: string;
  orderType?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(currentStatus);
  const [error, setError] = useState("");
  const [details, setDetails] = useState<OrderDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const options = orderType === "pickup" ? PICKUP_STATUSES : SUBSCRIPTION_STATUSES;
  const currentLabel = options.find((o) => o.value === currentStatus)?.label ?? currentStatus;

  // Lazy-load details when the dialog opens so the orders list isn't
  // pre-fetching every order's line items / box slots up front.
  useEffect(() => {
    if (!open || details) return;
    setLoadingDetails(true);
    setError("");
    getOrderDetails(orderId)
      .then((res) => {
        if ("error" in res && res.error) {
          setError(res.error);
        } else {
          setDetails(res as OrderDetails);
        }
      })
      .finally(() => setLoadingDetails(false));
  }, [open, orderId, details]);

  function handleSave() {
    if (status === currentStatus) { setOpen(false); return; }
    setError("");
    startTransition(async () => {
      const res = await updateOrderStatus(orderId, status);
      if ("error" in res && res.error) { setError(res.error); return; }
      setOpen(false);
      router.refresh();
    });
  }

  // Split line_items by product category. For pickup orders, line_items
  // is the canonical source — it carries empanadas + salsas + anything
  // else the customer ordered. For subscription orders, line_items only
  // has salsas; empanadas come from box_slots via details.empanadas.
  const lineItemEmpanadas = (details?.order.line_items ?? []).filter((li) => li.category === "empanada");
  const lineItemSalsas = (details?.order.line_items ?? []).filter((li) => li.category === "salsa");
  const lineItemOther = (details?.order.line_items ?? []).filter(
    (li) => li.category !== "empanada" && li.category !== "salsa"
  );
  const empanadaRows = details?.order.type === "subscription"
    ? (details?.empanadas ?? []).map((e) => ({ name: e.name, quantity: e.quantity }))
    : lineItemEmpanadas.map((li) => ({ name: li.name, quantity: li.quantity }));

  const whenText = details?.order.type === "pickup" && details?.order.pickup_at
    ? new Date(details.order.pickup_at).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" })
    : details?.order.delivery_date ?? "";

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>View</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Order {orderId.slice(0, 8)}
              {orderType && (
                <Badge variant={orderType === "pickup" ? "warning" : "secondary"}>
                  {orderType === "pickup" ? "Pickup" : "Subscription"}
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>

          {error && <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{error}</div>}

          {loadingDetails ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-warm-400" />
            </div>
          ) : details ? (
            <div className="space-y-4 max-h-[60vh] overflow-y-auto">
              {/* Customer */}
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-warm-500 mb-1">Customer</h3>
                <p className="text-sm font-medium text-warm-900">{details.customer?.full_name ?? "Unknown"}</p>
                <p className="text-xs text-warm-500">{details.customer?.email ?? ""}</p>
                {details.customer?.phone && (
                  <p className="text-xs text-warm-500">{details.customer.phone}</p>
                )}
              </section>

              {/* When */}
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-warm-500 mb-1">
                  {details.order.type === "pickup" ? "Pickup" : "Delivery"}
                </h3>
                <p className="text-sm text-warm-900">{whenText}</p>
                {details.subscription && (
                  <p className="text-xs text-warm-500 mt-0.5">
                    {details.subscription.plan_size}-pack · {details.subscription.cadence} subscription
                  </p>
                )}
              </section>

              {/* Empanadas */}
              {empanadaRows.length > 0 && (
                <section>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-warm-500 mb-1">Empanadas</h3>
                  <ul className="rounded-lg bg-warm-100 divide-y divide-warm-200">
                    {empanadaRows.map((row, i) => (
                      <li key={`${row.name}-${i}`} className="flex justify-between px-3 py-2 text-sm">
                        <span className="text-warm-800">{row.name}</span>
                        <span className="font-semibold text-warm-900">×{row.quantity}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Salsas */}
              {lineItemSalsas.length > 0 && (
                <section>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-warm-500 mb-1">
                    {lineItemSalsas.every((s) => s.unit_price_cents === 0) ? "Complimentary salsas" : "Salsas"}
                  </h3>
                  <ul className="rounded-lg bg-brand-50/40 border border-brand-200 divide-y divide-brand-100">
                    {lineItemSalsas.map((li, i) => (
                      <li key={`${li.product_id}-${i}`} className="flex justify-between px-3 py-2 text-sm">
                        <span className="text-warm-800">
                          {li.name}
                          {li.unit_price_cents === 0 && (
                            <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-green-600">Free</span>
                          )}
                        </span>
                        <span className="font-semibold text-warm-900">×{li.quantity}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Other line items (mains, paletas, etc.) — pickup orders only */}
              {lineItemOther.length > 0 && (
                <section>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-warm-500 mb-1">Other items</h3>
                  <ul className="rounded-lg bg-warm-100 divide-y divide-warm-200">
                    {lineItemOther.map((li, i) => (
                      <li key={`${li.product_id}-${i}`} className="flex justify-between px-3 py-2 text-sm">
                        <span className="text-warm-800">{li.name}</span>
                        <span className="font-semibold text-warm-900">×{li.quantity}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Total + Payment */}
              <section className="flex items-center justify-between rounded-lg bg-warm-100 px-3 py-2">
                <div>
                  <p className="text-xs uppercase tracking-wider text-warm-500">Total</p>
                  <p className="text-lg font-bold text-warm-900">{formatCurrency(details.order.total_cents)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-wider text-warm-500">Payment</p>
                  <Badge variant={details.payment?.status === "succeeded" || details.payment?.status === "paid" ? "success" : "secondary"}>
                    {details.payment?.status ?? "—"}
                  </Badge>
                </div>
              </section>

              {(details.payment?.stripe_session_id || details.payment?.stripe_invoice_id) && (
                <p className="text-[10px] font-mono text-warm-400 break-all">
                  {details.payment.stripe_session_id ?? details.payment.stripe_invoice_id}
                </p>
              )}

              <div className="border-t border-warm-200" />

              {/* Status management */}
              <section>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-warm-500">Status</h3>
                  <Badge>{currentLabel}</Badge>
                </div>
                <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                  {options.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </Select>
              </section>
            </div>
          ) : null}

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setOpen(false)}>Close</Button>
            <Button onClick={handleSave} disabled={isPending || status === currentStatus || loadingDetails}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Update Status
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
