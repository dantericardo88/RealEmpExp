import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CreditCard, DollarSign, Clock, CheckCircle2, XCircle } from "lucide-react";
import { BillingPortalButton } from "@/components/billing/portal-button";
import type { PaymentStatus } from "@/types/database";

const paymentStatusConfig: Record<PaymentStatus, { label: string; variant: "success" | "destructive" | "warning" | "secondary" }> = {
  succeeded: { label: "Paid", variant: "success" },
  failed: { label: "Failed", variant: "destructive" },
  pending: { label: "Pending", variant: "secondary" },
  refunded: { label: "Refunded", variant: "warning" },
  requires_action: { label: "Action Required", variant: "warning" },
};

export default async function BillingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: payments } = await supabase
    .from("payments")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  // Credit balance
  const { data: creditEntries } = await supabase
    .from("credits_ledger")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const creditBalance = creditEntries?.[0]?.balance_after_cents ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-warm-900">Billing & Payments</h1>
        <p className="mt-1 text-sm text-warm-500">Transparent pricing, no hidden fees. Here&apos;s your full payment history.</p>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/15 text-green-400">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-warm-500">Credit Balance</p>
              <p className="text-2xl font-bold text-warm-900">{formatCurrency(creditBalance)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/15 text-brand-500">
              <CreditCard className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-warm-500">Payment Method</p>
              <p className="text-sm font-medium text-warm-900">Manage via Stripe Portal</p>
              <BillingPortalButton />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Credit ledger */}
      {creditEntries && creditEntries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Credit History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {creditEntries.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between rounded-lg border border-warm-100 p-3">
                  <div>
                    <p className="text-sm font-medium text-warm-900">{entry.description}</p>
                    <p className="text-xs text-warm-400">{formatDate(entry.created_at)}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${entry.amount_cents >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {entry.amount_cents >= 0 ? "+" : ""}{formatCurrency(entry.amount_cents)}
                    </p>
                    <p className="text-xs text-warm-400">Bal: {formatCurrency(entry.balance_after_cents)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment history */}
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          {!payments?.length ? (
            <p className="py-4 text-center text-sm text-warm-400">No payments yet</p>
          ) : (
            <div className="space-y-3">
              {payments.map((payment) => {
                const config = paymentStatusConfig[payment.status as PaymentStatus] ?? paymentStatusConfig.pending;
                return (
                  <div key={payment.id} className="flex items-center justify-between rounded-lg border border-warm-100 p-4">
                    <div className="flex items-center gap-3">
                      {payment.status === "succeeded" ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      ) : payment.status === "failed" ? (
                        <XCircle className="h-5 w-5 text-red-500" />
                      ) : (
                        <Clock className="h-5 w-5 text-warm-400" />
                      )}
                      <div>
                        <p className="font-medium text-warm-900">{formatCurrency(payment.amount_cents)}</p>
                        <p className="text-xs text-warm-400">{formatDate(payment.created_at)}</p>
                      </div>
                    </div>
                    <Badge variant={config.variant}>{config.label}</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
