import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import { Crown, Loader2 } from "lucide-react";
import AdminLayout from "@/components/layout/AdminLayout";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-50 text-green-700 border-green-200",
  paused: "bg-yellow-50 text-yellow-700 border-yellow-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  expired: "bg-gray-100 text-gray-600 border-gray-200",
};

export default function AdminSubscriptions() {
  const { user, isAuthenticated } = useAuth();

  const { data: subscriptions, isLoading } = trpc.subscriptions.adminList.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const active = subscriptions?.filter(s => s.status === "active") ?? [];
  const paused = subscriptions?.filter(s => s.status === "paused") ?? [];

  return (
    <AdminLayout title={`Subscriptions (${subscriptions?.length ?? 0})`}>
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Active", count: active.length, color: "text-green-600", bg: "bg-green-50" },
          { label: "Paused", count: paused.length, color: "text-yellow-600", bg: "bg-yellow-50" },
          { label: "Total", count: subscriptions?.length ?? 0, color: "text-amber-600", bg: "bg-amber-50" },
        ].map(({ label, count, color, bg }) => (
          <div key={label} className="bg-white border border-amber-100 rounded-xl p-4 text-center shadow-sm">
            <div className={`text-2xl font-bold ${color}`}>{count}</div>
            <div className="text-xs text-[#8B6914] mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      ) : !subscriptions?.length ? (
        <div className="text-center py-20">
          <Crown className="w-12 h-12 text-amber-300 mx-auto mb-3" />
          <p className="text-[#8B6914]">No subscriptions yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {subscriptions.map((sub) => (
            <div key={sub.id} className="bg-white border border-amber-100 rounded-xl p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Crown className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-[#1C1008]">{sub.planName}</div>
                    <div className="text-sm text-[#8B6914]">
                      User #{sub.userId} · {sub.planSize} empanadas/week · {sub.deliveryDay}
                    </div>
                    <div className="text-sm font-medium text-amber-700 mt-0.5">
                      ${(sub.pricePerWeekCents / 100).toFixed(2)}/week
                    </div>
                    {sub.nextBillingDate && (
                      <div className="text-xs text-[#8B6914] mt-0.5">
                        Next billing: {new Date(sub.nextBillingDate).toLocaleDateString("en-CA")}
                      </div>
                    )}
                  </div>
                </div>
                <Badge className={STATUS_STYLES[sub.status] ?? "bg-gray-100 text-gray-600"}>
                  {sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
                </Badge>
              </div>
              {sub.pauseReason && (
                <div className="mt-2 text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 rounded px-3 py-1.5">
                  Pause reason: {sub.pauseReason}
                </div>
              )}
              {sub.cancelReason && (
                <div className="mt-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-1.5">
                  Cancel reason: {sub.cancelReason}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
