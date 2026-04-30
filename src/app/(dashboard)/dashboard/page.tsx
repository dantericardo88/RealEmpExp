import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import {
  Package, Calendar, CreditCard, Truck, Clock, ArrowRight,
  AlertCircle, CheckCircle2, PauseCircle
} from "lucide-react";

const statusConfig: Record<string, { variant: "default" | "success" | "warning" | "destructive" | "secondary"; icon: typeof CheckCircle2 }> = {
  active: { variant: "success", icon: CheckCircle2 },
  paused: { variant: "warning", icon: PauseCircle },
  pending: { variant: "secondary", icon: Clock },
  cancelled: { variant: "destructive", icon: AlertCircle },
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  // Fetch subscription
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .in("status", ["active", "paused", "pending"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  // Fetch upcoming orders
  const { data: upcomingOrders } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .in("status", ["pending", "prepared"])
    .order("delivery_date", { ascending: true })
    .limit(3);

  // Fetch credit balance
  const { data: creditEntries } = await supabase
    .from("credits_ledger")
    .select("balance_after_cents")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1);

  const creditBalance = creditEntries?.[0]?.balance_after_cents ?? 0;
  const config = subscription ? statusConfig[subscription.status] ?? statusConfig.pending : null;

  // Prefer the soonest unfulfilled order; otherwise fall back to the
  // subscription's planned next_delivery_date (set after commitBox / by the
  // recurring webhook).
  const nextDeliveryDate =
    upcomingOrders?.[0]?.delivery_date ?? subscription?.next_delivery_date ?? null;

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-warm-900">
          Welcome back{user.user_metadata?.full_name ? `, ${user.user_metadata.full_name.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-1 text-sm text-warm-500">
          {subscription
            ? "Your next box of empanadas is on its way. Here\u2019s everything at a glance."
            : "Let\u2019s get you set up with fresh empanadas delivered to your door."}
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/15 text-brand-500">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-warm-500">Plan</p>
              <p className="font-semibold text-warm-900">
                {subscription ? `${subscription.plan_size} empanadas` : "No plan"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/15 text-green-400">
              {config ? <config.icon className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
            </div>
            <div>
              <p className="text-sm text-warm-500">Status</p>
              {subscription ? (
                <Badge variant={config?.variant}>{subscription.status}</Badge>
              ) : (
                <p className="font-semibold text-warm-400">Inactive</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-warm-500">Next Delivery</p>
              <p className="font-semibold text-warm-900">
                {nextDeliveryDate ? formatDate(nextDeliveryDate) : "—"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-warm-500">Credit Balance</p>
              <p className="font-semibold text-warm-900">{formatCurrency(creditBalance)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cutoff banner */}
      {subscription?.cutoff_at && (
        <Card className="border-brand-700 bg-brand-500/10">
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-brand-500" />
              <div>
                <p className="font-medium text-brand-900">Edit deadline approaching</p>
                <p className="text-sm text-brand-400">
                  Customize your box before {formatDate(subscription.cutoff_at)}
                </p>
              </div>
            </div>
            <Link href="/box">
              <Button size="sm">Edit Box</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* No subscription CTA — StoryBrand: problem → plan → CTA */}
      {!subscription && (
        <Card className="border-brand-700 bg-gradient-to-r from-brand-500/10 to-brand-500/15">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <Package className="h-12 w-12 text-brand-500" />
            <h2 className="text-xl font-bold text-warm-900">
              Your family deserves better than boring takeout
            </h2>
            <p className="max-w-md text-sm text-warm-600">
              Pick a plan, choose your flavors from this week&apos;s menu, and we&apos;ll
              deliver hand-crafted empanadas to your door. Three generations of family
              recipe. Zero stress.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/plan">
                <Button size="lg">
                  Build Your First Box
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/menu">
                <Button size="lg" variant="outline">
                  <Clock className="h-4 w-4" />
                  Just one-time pickup
                </Button>
              </Link>
            </div>
            <p className="text-xs text-warm-400">
              No commitments. Skip, pause, or cancel anytime.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Upcoming deliveries */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Upcoming Deliveries</CardTitle>
          <Link href="/deliveries" className="text-sm text-brand-500 hover:text-brand-400 flex items-center gap-1">
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </CardHeader>
        <CardContent>
          {!upcomingOrders?.length ? (
            <p className="text-sm text-warm-400 py-4 text-center">No upcoming deliveries</p>
          ) : (
            <div className="space-y-3">
              {upcomingOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between rounded-lg border border-warm-100 p-4">
                  <div className="flex items-center gap-3">
                    <Truck className="h-5 w-5 text-warm-400" />
                    <div>
                      <p className="font-medium text-warm-900">{formatDate(order.delivery_date)}</p>
                      <p className="text-sm text-warm-500">{formatCurrency(order.total_cents)}</p>
                    </div>
                  </div>
                  <Badge variant={order.status === "prepared" ? "success" : "secondary"}>
                    {order.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/menu">
          <Card className="transition-shadow hover:shadow-md cursor-pointer border-brand-500/40">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/15 text-brand-500">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-warm-900">Order for Pickup</p>
                <p className="text-xs text-warm-500">Pick a date &amp; time, ready to grab</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/menu">
          <Card className="transition-shadow hover:shadow-md cursor-pointer">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/15 text-brand-500">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-warm-900">This Week&apos;s Menu</p>
                <p className="text-xs text-warm-500">New flavors, seasonal specials</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/account/referrals">
          <Card className="transition-shadow hover:shadow-md cursor-pointer">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/15 text-green-400">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-warm-900">Share the Love</p>
                <p className="text-xs text-warm-500">Give $10, get $10 for each friend</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/support">
          <Card className="transition-shadow hover:shadow-md cursor-pointer">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-warm-900">Get Help</p>
                <p className="text-xs text-warm-500">Report an issue or ask a question</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
