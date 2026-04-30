import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import { CateringLeadEditor, type AdminProduct, type LeadDetail } from "@/components/admin/CateringLeadEditor";

function fmtDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const STATUS_LABEL: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  won: "Won",
  lost: "Lost",
};

export default async function CateringLeadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
        Admin access required.
      </div>
    );
  }

  const { data: lead, error } = await supabase
    .from("catering_leads")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
        Failed to load lead: {error.message}
      </div>
    );
  }
  if (!lead) notFound();

  // Reuse the same menu pipeline as the customer-facing form so the
  // admin edits using the live published menu — same flavor list the
  // customer was offered.
  const { data: menuWindow } = await supabase
    .from("menu_windows")
    .select("id")
    .eq("status", "published")
    .order("start_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  let products: AdminProduct[] = [];
  if (menuWindow) {
    const { data: rows } = await supabase
      .from("menu_items")
      .select("is_sold_out, product:products(*)")
      .eq("menu_window_id", menuWindow.id)
      .order("display_order", { ascending: true });

    products = (rows ?? [])
      .filter((r) => r.product && !r.is_sold_out)
      .map((r) => {
        const p = r.product as unknown as {
          id: string;
          name: string;
          price_cents: number;
          image_url: string | null;
          is_vegetarian: boolean | null;
          is_vegan: boolean | null;
        };
        return {
          id: p.id,
          name: p.name,
          price_cents: p.price_cents,
          image_url: p.image_url,
          is_vegetarian: p.is_vegetarian ?? false,
          is_vegan: p.is_vegan ?? false,
        };
      });
  }

  const detail = lead as LeadDetail;
  const quoteNumber = detail.id.slice(0, 8).toUpperCase();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/catering"
          className="inline-flex items-center gap-1.5 text-sm text-warm-500 hover:text-brand-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to all leads
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-warm-900">
            Quote <span className="font-mono">#{quoteNumber}</span>
          </h1>
          <Badge variant="outline">{STATUS_LABEL[detail.status] ?? detail.status}</Badge>
          {detail.payment_status === "paid" && (
            <Badge variant="secondary">Paid {fmtDate(detail.paid_at)}</Badge>
          )}
          {detail.payment_status === "pending" && (
            <Badge variant="outline">Payment pending</Badge>
          )}
        </div>
      </div>

      {/* Customer + event details — read-only */}
      <Card>
        <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
          <DetailRow label="Customer" value={detail.customer_name} />
          <DetailRow label="Email" value={detail.email} mono />
          <DetailRow label="Phone" value={detail.phone} mono />
          <DetailRow label="Submitted" value={fmtDate(detail.created_at)} />
          <DetailRow label="Event date" value={detail.event_date ?? "Flexible"} />
          <DetailRow label="Occasion" value={detail.occasion ?? "—"} />
          <DetailRow label="Location" value={detail.location ?? "—"} />
          <DetailRow
            label="Quote sent"
            value={
              detail.quote_sent_at ? fmtDate(detail.quote_sent_at) : "Not sent yet"
            }
          />
          {detail.dietary_notes && (
            <div className="sm:col-span-2">
              <DetailRow
                label="Dietary notes"
                value={detail.dietary_notes}
                multiline
              />
            </div>
          )}
          {detail.message && (
            <div className="sm:col-span-2">
              <DetailRow label="Customer message" value={detail.message} multiline />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Editable area — items, status, notes, send-quote */}
      <CateringLeadEditor lead={detail} products={products} />
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono,
  multiline,
}: {
  label: string;
  value: string;
  mono?: boolean;
  multiline?: boolean;
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-warm-500">{label}</p>
      <p
        className={
          "mt-1 text-warm-900 " +
          (mono ? "font-mono text-sm " : "") +
          (multiline ? "whitespace-pre-wrap" : "")
        }
      >
        {value}
      </p>
    </div>
  );
}
