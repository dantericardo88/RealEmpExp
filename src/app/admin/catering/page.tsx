import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChefHat } from "lucide-react";

type LeadRow = {
  id: string;
  customer_name: string;
  email: string;
  phone: string;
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
  quote_sent_at: string | null;
};

const FULFILLMENT_LABEL: Record<string, string> = {
  pending: "Awaiting prep",
  prepared: "Prepared",
  delivered: "Delivered",
};

const STATUS_LABEL: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  won: "Won",
  lost: "Lost",
};

function statusVariant(
  status: string
): "default" | "secondary" | "outline" | "destructive" {
  if (status === "new") return "default";
  if (status === "won") return "secondary";
  if (status === "lost") return "destructive";
  return "outline";
}

function fmtCurrency(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function AdminCateringPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const filter = params.status ?? "all";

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

  let query = supabase
    .from("catering_leads")
    .select(
      "id, customer_name, email, phone, status, payment_status, fulfillment_status, total_quantity, estimate_cents, revised_total_quantity, revised_estimate_cents, event_date, occasion, created_at, quote_sent_at"
    )
    .order("created_at", { ascending: false });

  if (filter !== "all") {
    query = query.eq("status", filter);
  }

  const { data: leads, error } = await query;
  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
        Failed to load leads: {error.message}
      </div>
    );
  }

  const rows = (leads ?? []) as LeadRow[];

  // Bucket counts so the filter pills show how much is in each state.
  const counts: Record<string, number> = { all: rows.length };
  for (const r of rows) {
    counts[r.status] = (counts[r.status] ?? 0) + 1;
  }

  const filters: { key: string; label: string }[] = [
    { key: "all", label: "All" },
    { key: "new", label: "New" },
    { key: "contacted", label: "Contacted" },
    { key: "quoted", label: "Quoted" },
    { key: "won", label: "Won" },
    { key: "lost", label: "Lost" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ChefHat className="h-6 w-6 text-brand-500" />
        <h1 className="text-2xl font-bold text-warm-900">Catering leads</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const active = filter === f.key;
          return (
            <Link
              key={f.key}
              href={f.key === "all" ? "/admin/catering" : `/admin/catering?status=${f.key}`}
              className={
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors " +
                (active
                  ? "bg-brand-500 text-white"
                  : "bg-warm-100 text-warm-700 hover:bg-warm-200")
              }
            >
              {f.label}
              {f.key !== "all" && counts[f.key] !== undefined && (
                <span
                  className={
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold " +
                    (active ? "bg-white/20" : "bg-warm-50 text-warm-500")
                  }
                >
                  {counts[f.key] ?? 0}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-warm-500">
            No catering leads {filter !== "all" ? `with status "${filter}"` : "yet"}.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-warm-200 bg-warm-100 text-left text-xs uppercase text-warm-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Quote #</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">Empanadas</th>
                  <th className="px-4 py-3 font-semibold">Estimate</th>
                  <th className="px-4 py-3 font-semibold">Event</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((lead) => {
                  const qty = lead.revised_total_quantity ?? lead.total_quantity;
                  const cents = lead.revised_estimate_cents ?? lead.estimate_cents;
                  return (
                    <tr
                      key={lead.id}
                      className="border-b border-warm-100 transition-colors hover:bg-warm-50"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-warm-700">
                        <Link
                          href={`/admin/catering/${lead.id}`}
                          className="font-semibold text-brand-600 hover:underline"
                        >
                          #{lead.id.slice(0, 8).toUpperCase()}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-warm-900">{lead.customer_name}</div>
                        <div className="text-xs text-warm-500">{lead.email}</div>
                      </td>
                      <td className="px-4 py-3 text-warm-700">{lead.phone}</td>
                      <td className="px-4 py-3 text-warm-700">{qty}</td>
                      <td className="px-4 py-3 font-semibold text-brand-600">
                        {fmtCurrency(cents)}
                        {lead.revised_estimate_cents !== null && (
                          <div className="text-[10px] uppercase text-warm-400">
                            revised
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-warm-700">
                        {lead.event_date ? (
                          <>
                            <div>{lead.event_date}</div>
                            {lead.occasion && (
                              <div className="text-xs text-warm-500">{lead.occasion}</div>
                            )}
                          </>
                        ) : (
                          <span className="text-warm-400">flexible</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant={statusVariant(lead.status)}>
                            {STATUS_LABEL[lead.status] ?? lead.status}
                          </Badge>
                          {lead.payment_status === "paid" && (
                            <Badge variant="secondary">Paid</Badge>
                          )}
                          {lead.payment_status === "paid" && (
                            <Badge
                              variant={
                                lead.fulfillment_status === "delivered"
                                  ? "secondary"
                                  : "outline"
                              }
                            >
                              {FULFILLMENT_LABEL[lead.fulfillment_status] ??
                                lead.fulfillment_status}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-warm-500">
                        {fmtDate(lead.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
