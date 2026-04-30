import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChefHat,
  ArrowRight,
  Clock,
  Truck,
  CheckCircle2,
  Calendar,
  Phone,
} from "lucide-react";

type LeadRow = {
  id: string;
  status: string;
  payment_status: string;
  fulfillment_status: string;
  total_quantity: number;
  estimate_cents: number;
  revised_total_quantity: number | null;
  revised_estimate_cents: number | null;
  event_date: string | null;
  occasion: string | null;
  created_at: string;
  paid_at: string | null;
};

const STATUS_LABEL: Record<string, string> = {
  new: "Pending review",
  contacted: "In discussion",
  quoted: "Quote ready",
  won: "Confirmed",
  lost: "Not booked",
};

const FULFILLMENT_LABEL: Record<string, string> = {
  pending: "Awaiting prep",
  prepared: "Prepared",
  delivered: "Delivered",
};

function fmtCurrency(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function CustomerCateringPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!user.email) {
    return (
      <div className="rounded-xl border border-warm-200 bg-warm-100 p-6 text-warm-700">
        We couldn&apos;t find an email on your account. Please contact support.
      </div>
    );
  }

  // Match by email (case-insensitive). Catering inquiries are anonymous-
  // friendly — they may have been submitted before this user signed up,
  // so we lookup by the email captured on the form, not by user_id.
  // Service client bypasses the admin-only RLS policy on catering_leads;
  // safe because the email filter comes from the authenticated session,
  // not user input.
  const admin = await createServiceClient();
  const { data: leads, error } = await admin
    .from("catering_leads")
    .select(
      "id, status, payment_status, fulfillment_status, total_quantity, estimate_cents, revised_total_quantity, revised_estimate_cents, event_date, occasion, created_at, paid_at"
    )
    .ilike("email", user.email)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
        Failed to load your catering orders: {error.message}
      </div>
    );
  }

  const rows = (leads ?? []) as LeadRow[];

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between gap-4">
        <div className="flex items-center gap-3">
          <ChefHat className="h-6 w-6 text-brand-500" />
          <h1 className="text-2xl font-bold text-warm-900">My catering orders</h1>
        </div>
        <Link href="/catering">
          <Button variant="outline" size="sm">
            Request a new quote
            <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="space-y-4 py-12 text-center">
            <ChefHat className="mx-auto h-10 w-10 text-warm-300" />
            <div>
              <p className="font-medium text-warm-900">No catering orders yet</p>
              <p className="mt-1 text-sm text-warm-500">
                Catering starts at 50 empanadas — perfect for offices, weddings,
                and parties of all sizes.
              </p>
            </div>
            <Link href="/catering">
              <Button>
                Request a quote
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {rows.map((lead) => (
            <CateringOrderCard key={lead.id} lead={lead} />
          ))}
        </div>
      )}

      <div className="border-t border-warm-200 pt-6 text-center">
        <p className="text-sm text-warm-500">
          Questions about an order? Call us at{" "}
          <a
            href="tel:4165754421"
            className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline"
          >
            <Phone className="h-3.5 w-3.5" />
            (416) 575-4421
          </a>
        </p>
      </div>
    </div>
  );
}

function CateringOrderCard({ lead }: { lead: LeadRow }) {
  const quoteNumber = lead.id.slice(0, 8).toUpperCase();
  const qty = lead.revised_total_quantity ?? lead.total_quantity;
  const cents = lead.revised_estimate_cents ?? lead.estimate_cents;
  const isPaid = lead.payment_status === "paid";

  // Pick the most informative single status label. Fulfillment > payment > funnel.
  let primaryLabel: string;
  let primaryIcon: React.ComponentType<{ className?: string }>;
  let primaryTone: "default" | "secondary" | "outline";

  if (lead.fulfillment_status === "delivered") {
    primaryLabel = "Delivered";
    primaryIcon = Truck;
    primaryTone = "secondary";
  } else if (lead.fulfillment_status === "prepared") {
    primaryLabel = "Ready for delivery";
    primaryIcon = ChefHat;
    primaryTone = "secondary";
  } else if (isPaid) {
    primaryLabel = "Confirmed — awaiting prep";
    primaryIcon = CheckCircle2;
    primaryTone = "secondary";
  } else if (lead.status === "quoted") {
    primaryLabel = "Quote ready — pay to confirm";
    primaryIcon = ArrowRight;
    primaryTone = "default";
  } else if (lead.status === "lost") {
    primaryLabel = "Not booked";
    primaryIcon = Clock;
    primaryTone = "outline";
  } else {
    primaryLabel = STATUS_LABEL[lead.status] ?? lead.status;
    primaryIcon = Clock;
    primaryTone = "outline";
  }
  const PrimaryIcon = primaryIcon;

  const ctaLabel =
    lead.status === "quoted" && !isPaid
      ? "View & Pay →"
      : "View order →";

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/catering/quote/${lead.id}`}
                className="font-mono text-sm font-bold text-brand-600 hover:underline"
              >
                #{quoteNumber}
              </Link>
              <Badge variant={primaryTone}>
                <PrimaryIcon className="mr-1 h-3 w-3" />
                {primaryLabel}
              </Badge>
              {lead.payment_status === "paid" && (
                <Badge variant="outline" className="text-xs">
                  {FULFILLMENT_LABEL[lead.fulfillment_status] ?? lead.fulfillment_status}
                </Badge>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-warm-600">
              <span>
                <span className="text-warm-400">Empanadas:</span>{" "}
                <span className="font-medium text-warm-900">{qty}</span>
              </span>
              <span>
                <span className="text-warm-400">Total:</span>{" "}
                <span className="font-bold text-brand-600">{fmtCurrency(cents)}</span>
                {lead.revised_estimate_cents !== null && (
                  <span className="ml-1 text-[10px] uppercase text-warm-400">
                    final
                  </span>
                )}
              </span>
              {lead.event_date && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-warm-400" />
                  <span className="font-medium text-warm-900">{fmtDate(lead.event_date)}</span>
                  {lead.occasion && (
                    <span className="text-warm-400">· {lead.occasion}</span>
                  )}
                </span>
              )}
              <span className="text-xs text-warm-400">
                Submitted {fmtDate(lead.created_at)}
              </span>
            </div>
          </div>

          <Link href={`/catering/quote/${lead.id}`}>
            <Button
              size="sm"
              variant={lead.status === "quoted" && !isPaid ? "default" : "outline"}
            >
              {ctaLabel}
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
