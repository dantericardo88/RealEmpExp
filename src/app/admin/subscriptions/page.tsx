import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Users } from "lucide-react";
import { ManageSubscriptionButton } from "@/components/admin/subscription-actions";
import type { SubscriptionStatus } from "@/types/database";

const statusVariant: Record<SubscriptionStatus, "default" | "success" | "warning" | "destructive" | "secondary"> = {
  active: "success",
  paused: "warning",
  pending: "secondary",
  cancelled: "destructive",
  expired: "default",
};

export default async function SubscriptionsPage() {
  const supabase = await createClient();
  const { data: subscriptions } = await supabase
    .from("subscriptions")
    .select("*, profiles:user_id(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">Subscriptions</h1>
          <p className="mt-1 text-sm text-warm-500">Manage all subscriber accounts</p>
        </div>
        <div />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-warm-100 bg-warm-200">
                  <th className="p-4 text-left font-medium text-warm-500">Subscriber</th>
                  <th className="p-4 text-left font-medium text-warm-500">Plan</th>
                  <th className="p-4 text-left font-medium text-warm-500">Cadence</th>
                  <th className="p-4 text-left font-medium text-warm-500">Day</th>
                  <th className="p-4 text-left font-medium text-warm-500">Status</th>
                  <th className="p-4 text-left font-medium text-warm-500">Next Delivery</th>
                  <th className="p-4 text-right font-medium text-warm-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {!subscriptions?.length ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-warm-400">
                      <Users className="mx-auto h-8 w-8 text-warm-300" />
                      <p className="mt-2">No subscriptions yet</p>
                    </td>
                  </tr>
                ) : (
                  subscriptions.map((sub) => {
                    const customer = (sub as unknown as { profiles: { full_name: string; email: string } }).profiles;
                    return (
                      <tr key={sub.id} className="border-b border-warm-200 hover:bg-warm-200">
                        <td className="p-4">
                          <p className="font-medium">{customer?.full_name ?? "Unknown"}</p>
                          <p className="text-xs text-warm-400">{customer?.email ?? ""}</p>
                        </td>
                        <td className="p-4">{sub.plan_size} empanadas</td>
                        <td className="p-4 capitalize">{sub.cadence}</td>
                        <td className="p-4 capitalize">{sub.delivery_day}</td>
                        <td className="p-4">
                          <Badge variant={statusVariant[sub.status as SubscriptionStatus]}>
                            {sub.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-warm-500">
                          {sub.next_delivery_at ? formatDate(sub.next_delivery_at) : "—"}
                        </td>
                        <td className="p-4 text-right">
                          <ManageSubscriptionButton subscriptionId={sub.id} currentStatus={sub.status} />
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
