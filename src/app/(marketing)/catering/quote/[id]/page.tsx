import Link from "next/link";
import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Phone, Clock, ChefHat, Truck } from "lucide-react";
import { CateringQuotePayButton } from "@/components/catering/CateringQuotePayButton";
import { isTaxEnabled } from "@/lib/env";

type Item = {
  product_id: string;
  name: string;
  quantity: number;
  unit_price_cents: number;
};

type LeadView = {
  id: string;
  customer_name: string;
  email: string;
  status: string;
  payment_status: string;
  items: Item[];
  total_quantity: number;
  estimate_cents: number;
  revised_items: Item[] | null;
  revised_total_quantity: number | null;
  revised_estimate_cents: number | null;
  event_date: string | null;
  occasion: string | null;
  location: string | null;
  paid_at: string | null;
  quote_sent_at: string | null;
  fulfillment_status: string;
  prepared_at: string | null;
  delivered_at: string | null;
};

function fmt(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export default async function CustomerQuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paid?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;

  // Public access: anyone with the UUID can view. RLS would otherwise
  // block this — admin-only SELECT — so we use the service-role client.
  // The UUID is the access token; share it with the customer via SMS.
  const supabase = await createServiceClient();
  const { data: lead, error } = await supabase
    .from("catering_leads")
    .select(
      "id, customer_name, email, status, payment_status, items, total_quantity, estimate_cents, revised_items, revised_total_quantity, revised_estimate_cents, event_date, occasion, location, paid_at, quote_sent_at, fulfillment_status, prepared_at, delivered_at"
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !lead) notFound();

  const view = lead as LeadView;
  const quoteNumber = view.id.slice(0, 8).toUpperCase();

  const isQuoted = view.status === "quoted" || view.status === "won";
  const isPaid = view.payment_status === "paid";
  const items: Item[] = view.revised_items ?? view.items;
  const totalQty = view.revised_total_quantity ?? view.total_quantity;
  const subtotalCents = view.revised_estimate_cents ?? view.estimate_cents;

  // Tax disclosure on the quote page is gated on the same env var as
  // the Stripe automatic_tax wiring — if tax isn't enabled, hide the
  // HST estimate line so the customer-facing total matches what
  // Stripe will actually charge.
  const showTax = isTaxEnabled();
  const ESTIMATED_HST_RATE = 0.13;
  const estimatedTaxCents = Math.round(subtotalCents * ESTIMATED_HST_RATE);
  const estimatedTotalCents = subtotalCents + estimatedTaxCents;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      {/* Header */}
      <div className="text-center">
        <p className="text-xs uppercase tracking-widest text-brand-500">
          Real Empanada · Catering
        </p>
        <h1 className="mt-2 text-3xl font-bold text-warm-900">
          Quote <span className="font-mono">#{quoteNumber}</span>
        </h1>
        <p className="mt-2 text-warm-500">
          Hi {view.customer_name.split(" ")[0]}, here&apos;s your catering quote.
        </p>
      </div>

      {/* Status banner */}
      {isPaid ? (
        <div className="mt-8 space-y-4">
          <div className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center">
            {view.fulfillment_status === "delivered" ? (
              <>
                <Truck className="mx-auto h-10 w-10 text-green-600" />
                <p className="mt-3 text-lg font-semibold text-green-900">
                  Delivered — thanks for choosing Real Empanada!
                </p>
                <p className="mt-1 text-sm text-green-700">
                  We hope it was a hit. Tell your friends.
                </p>
              </>
            ) : view.fulfillment_status === "prepared" ? (
              <>
                <ChefHat className="mx-auto h-10 w-10 text-green-600" />
                <p className="mt-3 text-lg font-semibold text-green-900">
                  Your order is ready
                </p>
                <p className="mt-1 text-sm text-green-700">
                  Hot off the press, on its way to you{view.event_date ? ` on ${view.event_date}` : ""}.
                </p>
              </>
            ) : (
              <>
                <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" />
                <p className="mt-3 text-lg font-semibold text-green-900">
                  Paid — see you{view.event_date ? ` on ${view.event_date}` : " soon"}!
                </p>
                <p className="mt-1 text-sm text-green-700">
                  We&apos;ll start prepping closer to your event date.
                </p>
              </>
            )}
          </div>

          {/* Fulfillment progress strip */}
          <div className="grid grid-cols-3 gap-2">
            {[
              {
                label: "Paid",
                icon: CheckCircle2,
                done: true,
                ts: view.paid_at,
              },
              {
                label: "Prepared",
                icon: ChefHat,
                done: view.fulfillment_status === "prepared" || view.fulfillment_status === "delivered",
                ts: view.prepared_at,
              },
              {
                label: "Delivered",
                icon: Truck,
                done: view.fulfillment_status === "delivered",
                ts: view.delivered_at,
              },
            ].map((stage) => {
              const Icon = stage.icon;
              return (
                <div
                  key={stage.label}
                  className={
                    "rounded-xl border p-3 text-center " +
                    (stage.done
                      ? "border-green-300 bg-green-50"
                      : "border-warm-200 bg-warm-50")
                  }
                >
                  <Icon
                    className={
                      "mx-auto h-5 w-5 " +
                      (stage.done ? "text-green-600" : "text-warm-300")
                    }
                  />
                  <p
                    className={
                      "mt-1.5 text-xs font-semibold " +
                      (stage.done ? "text-green-800" : "text-warm-400")
                    }
                  >
                    {stage.label}
                  </p>
                  {stage.done && stage.ts && (
                    <p className="text-[10px] text-warm-500">
                      {new Date(stage.ts).toLocaleDateString("en-CA", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : !isQuoted ? (
        <div className="mt-8 rounded-2xl border border-warm-200 bg-warm-100 p-6 text-center">
          <Clock className="mx-auto h-10 w-10 text-warm-500" />
          <p className="mt-3 text-lg font-semibold text-warm-900">
            Your quote is being prepared
          </p>
          <p className="mt-1 text-sm text-warm-600">
            Richard will call you to confirm details, then we&apos;ll text you a link
            to view and pay your final quote.
          </p>
        </div>
      ) : sp.paid === "cancelled" ? (
        <div className="mt-8 rounded-2xl border border-yellow-200 bg-yellow-50 p-4 text-center text-sm text-yellow-800">
          Payment cancelled. Your quote is still open below — pay when you&apos;re ready.
        </div>
      ) : null}

      {/* Quote details */}
      <Card className="mt-8">
        <CardContent className="p-6">
          <h2 className="text-lg font-bold text-warm-900">Your order</h2>
          <ul className="mt-4 divide-y divide-warm-100">
            {items.map((item) => (
              <li
                key={item.product_id}
                className="flex items-center justify-between py-3"
              >
                <div>
                  <p className="font-medium text-warm-900">{item.name}</p>
                  <p className="text-xs text-warm-500">
                    {fmt(item.unit_price_cents)} retail
                  </p>
                </div>
                <p className="font-mono text-warm-900">×{item.quantity}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-2 border-t border-warm-200 pt-4 text-sm">
            <div className="flex justify-between text-warm-600">
              <span>Empanadas</span>
              <span className="font-medium text-warm-900">{totalQty}</span>
            </div>
            {view.event_date && (
              <div className="flex justify-between text-warm-600">
                <span>Event date</span>
                <span className="font-medium text-warm-900">{view.event_date}</span>
              </div>
            )}
            {view.location && (
              <div className="flex justify-between text-warm-600">
                <span>Location</span>
                <span className="font-medium text-warm-900">{view.location}</span>
              </div>
            )}
            {showTax ? (
              <>
                <div className="flex justify-between border-t border-warm-200 pt-3 text-warm-700">
                  <span>Subtotal</span>
                  <span className="font-medium text-warm-900">{fmt(subtotalCents)}</span>
                </div>
                <div className="flex justify-between text-warm-600">
                  <span>HST (13%, estimated)</span>
                  <span className="font-medium text-warm-900">{fmt(estimatedTaxCents)}</span>
                </div>
                <div className="flex justify-between border-t border-warm-200 pt-3 text-base">
                  <span className="font-semibold text-warm-900">Estimated total</span>
                  <span className="text-2xl font-bold text-brand-600">
                    {fmt(estimatedTotalCents)}
                  </span>
                </div>
                <p className="text-xs text-warm-400">
                  Final tax is calculated at checkout based on your billing address.
                </p>
              </>
            ) : (
              <div className="flex justify-between border-t border-warm-200 pt-3 text-base">
                <span className="font-semibold text-warm-900">Total</span>
                <span className="text-2xl font-bold text-brand-600">
                  {fmt(subtotalCents)}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Payment action */}
      {isQuoted && !isPaid && (
        <div className="mt-6">
          <CateringQuotePayButton leadId={view.id} />
          <p className="mt-3 text-center text-xs text-warm-500">
            Secure payment by Stripe.{" "}
            {showTax
              ? `Subtotal ${fmt(subtotalCents)} plus applicable tax.`
              : `Final amount: ${fmt(subtotalCents)}.`}
          </p>
        </div>
      )}

      {/* Help */}
      <div className="mt-12 border-t border-warm-200 pt-6 text-center">
        <p className="text-sm text-warm-500">
          Questions? Call us at{" "}
          <a
            href="tel:4165754421"
            className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline"
          >
            <Phone className="h-3.5 w-3.5" />
            (416) 575-4421
          </a>
        </p>
        <p className="mt-2 text-xs text-warm-400">
          <Link href="/" className="hover:underline">
            ← Back to Real Empanada
          </Link>
        </p>
      </div>
    </div>
  );
}
