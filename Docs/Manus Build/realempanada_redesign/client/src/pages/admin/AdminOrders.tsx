import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ShoppingBag, Loader2, ChevronDown } from "lucide-react";
import AdminLayout from "@/components/layout/AdminLayout";

const STATUS_OPTIONS = ["pending", "prepared", "out_for_delivery", "delivered", "failed", "skipped"] as const;

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  prepared: "bg-blue-50 text-blue-700 border-blue-200",
  out_for_delivery: "bg-purple-50 text-purple-700 border-purple-200",
  delivered: "bg-green-50 text-green-700 border-green-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  skipped: "bg-gray-100 text-gray-600 border-gray-200",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  prepared: "Prepared",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  failed: "Failed",
  skipped: "Skipped",
};

export default function AdminOrders() {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const { data: orders, isLoading } = trpc.orders.adminList.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const updateStatusMutation = trpc.orders.adminUpdateStatus.useMutation({
    onSuccess: () => { toast.success("Order status updated"); utils.orders.adminList.invalidate(); },
    onError: () => toast.error("Failed to update order"),
  });

  return (
    <AdminLayout title={`Orders (${orders?.length ?? 0})`}>
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      ) : !orders?.length ? (
        <div className="text-center py-20">
          <ShoppingBag className="w-12 h-12 text-amber-300 mx-auto mb-3" />
          <p className="text-[#8B6914]">No orders yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="bg-white border border-amber-100 rounded-xl shadow-sm overflow-hidden">
              {/* Order header */}
              <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-amber-50/50 transition-colors"
                onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <ShoppingBag className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-[#1C1008]">Order #{order.id}</div>
                    <div className="text-xs text-[#8B6914]">
                      {order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString() : "No date set"}
                      {" · "}${(order.totalCents / 100).toFixed(2)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs ${STATUS_STYLES[order.status] ?? "bg-gray-100 text-gray-600"}`}>
                    {STATUS_LABELS[order.status] ?? order.status}
                  </Badge>
                  <ChevronDown className={`w-4 h-4 text-amber-400 transition-transform ${expandedId === order.id ? "rotate-180" : ""}`} />
                </div>
              </div>

              {/* Expanded details */}
              {expandedId === order.id && (
                <div className="border-t border-amber-100 p-4 bg-amber-50/30">
                  <div className="text-sm text-[#5C3D1E] mb-3">
                    <span className="font-medium">Delivery address:</span> {order.deliveryStreet ? `${order.deliveryStreet}, ${order.deliveryCity ?? ''} ${order.deliveryPostalCode ?? ''}`.trim() : "Not set"}
                  </div>
                  <div className="mb-3">
                    <div className="text-xs text-[#8B6914] font-medium mb-2">Update Status:</div>
                    <div className="flex flex-wrap gap-2">
                      {STATUS_OPTIONS.map((status) => (
                        <button
                          key={status}
                          onClick={() => updateStatusMutation.mutate({ id: order.id, status })}
                          disabled={order.status === status || updateStatusMutation.isPending}
                          className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                            order.status === status
                              ? `${STATUS_STYLES[status]} opacity-100 cursor-default`
                              : "bg-white border-amber-200 text-[#8B6914] hover:border-amber-400 hover:bg-amber-50"
                          }`}
                        >
                          {STATUS_LABELS[status]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
