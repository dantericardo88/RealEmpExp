import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Package, Calendar, Pause, Play, X, ChevronRight,
  ShoppingBag, User, HeadphonesIcon, Crown, Clock, CheckCircle2
} from "lucide-react";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  prepared: "bg-blue-100 text-blue-800",
  out_for_delivery: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  skipped: "bg-gray-100 text-gray-800",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  prepared: "Being Prepared",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  failed: "Delivery Failed",
  skipped: "Skipped",
};

export default function Dashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  const { data: subscription, refetch: refetchSub } = trpc.subscriptions.mySubscription.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: orders } = trpc.orders.myOrders.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const pauseMutation = trpc.subscriptions.pause.useMutation({
    onSuccess: () => { toast.success("Subscription paused"); refetchSub(); },
    onError: () => toast.error("Failed to pause subscription"),
  });

  const resumeMutation = trpc.subscriptions.resume.useMutation({
    onSuccess: () => { toast.success("Subscription resumed"); refetchSub(); },
    onError: () => toast.error("Failed to resume subscription"),
  });

  const cancelMutation = trpc.subscriptions.cancel.useMutation({
    onSuccess: () => { toast.success("Subscription cancelled"); refetchSub(); },
    onError: () => toast.error("Failed to cancel subscription"),
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FEFAF4] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FEFAF4] flex flex-col items-center justify-center gap-4">
        <Crown className="w-12 h-12 text-amber-500" />
        <h2 className="font-playfair text-2xl font-bold text-[#1C1008]">Sign in to access your dashboard</h2>
        <Button className="bg-[#C8860A] text-white" onClick={() => window.location.href = getLoginUrl()}>
          Sign In
        </Button>
      </div>
    );
  }

  const upcomingOrders = orders?.filter(o => ["pending", "prepared", "out_for_delivery"].includes(o.status)) ?? [];
  const pastOrders = orders?.filter(o => ["delivered", "failed", "skipped"].includes(o.status)) ?? [];

  return (
    <div className="min-h-screen bg-[#FEFAF4]">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-playfair text-3xl font-bold text-[#1C1008]">
            Welcome back, {user?.name?.split(" ")[0] ?? "friend"}!
          </h1>
          <p className="text-[#8B6914] mt-1">Manage your subscription, orders, and preferences</p>
        </div>

        {/* Quick Nav */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { icon: Package, label: "Box Builder", path: "/dashboard/box-builder", color: "text-amber-600" },
            { icon: User, label: "My Profile", path: "/dashboard/profile", color: "text-blue-600" },
            { icon: HeadphonesIcon, label: "Support", path: "/dashboard/support", color: "text-purple-600" },
            { icon: ShoppingBag, label: "Order More", path: "/order", color: "text-green-600" },
          ].map(({ icon: Icon, label, path, color }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-amber-100 hover:border-amber-300 hover:shadow-sm transition-all"
            >
              <Icon className={`w-6 h-6 ${color}`} />
              <span className="text-sm font-medium text-[#1C1008]">{label}</span>
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Subscription Card */}
          <div className="lg:col-span-1">
            <Card className="border-amber-200">
              <CardHeader className="pb-3">
                <CardTitle className="font-playfair text-lg text-[#1C1008] flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-500" />
                  My Subscription
                </CardTitle>
              </CardHeader>
              <CardContent>
                {subscription ? (
                  <div className="space-y-4">
                    <div>
                      <div className="font-semibold text-[#1C1008] text-lg">{subscription.planName}</div>
                      <div className="text-sm text-[#8B6914]">{subscription.planSize} empanadas/week</div>
                      <div className="text-sm text-[#8B6914]">
                        Delivery: {subscription.deliveryDay ? subscription.deliveryDay.charAt(0).toUpperCase() + subscription.deliveryDay.slice(1) : "TBD"}
                      </div>
                    </div>
                    <Badge className={subscription.status === "active" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                      {subscription.status === "active" ? "Active" : subscription.status === "paused" ? "Paused" : subscription.status}
                    </Badge>
                    <div className="text-2xl font-bold text-[#1C1008]">
                      ${(subscription.pricePerWeekCents / 100).toFixed(2)}<span className="text-sm font-normal text-[#8B6914]">/week</span>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Button
                        size="sm"
                        className="bg-amber-500 hover:bg-amber-600 text-white w-full"
                        onClick={() => navigate("/dashboard/box-builder")}
                      >
                        <Package className="w-4 h-4 mr-1" /> Build My Box
                      </Button>
                      {subscription.status === "active" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full border-amber-200"
                          onClick={() => pauseMutation.mutate({ subscriptionId: subscription.id })}
                          disabled={pauseMutation.isPending}
                        >
                          <Pause className="w-4 h-4 mr-1" /> Pause
                        </Button>
                      ) : subscription.status === "paused" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full border-green-200 text-green-700"
                          onClick={() => resumeMutation.mutate({ subscriptionId: subscription.id })}
                          disabled={resumeMutation.isPending}
                        >
                          <Play className="w-4 h-4 mr-1" /> Resume
                        </Button>
                      ) : null}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="w-full text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => {
                          if (confirm("Are you sure you want to cancel your subscription?")) {
                            cancelMutation.mutate({ subscriptionId: subscription.id });
                          }
                        }}
                        disabled={cancelMutation.isPending}
                      >
                        <X className="w-4 h-4 mr-1" /> Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Package className="w-10 h-10 text-amber-300 mx-auto mb-3" />
                    <p className="text-sm text-[#8B6914] mb-4">No active subscription</p>
                    <Button
                      className="bg-[#C8860A] hover:bg-[#A06A08] text-white w-full"
                      onClick={() => navigate("/subscribe")}
                    >
                      Subscribe Now
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Orders */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upcoming */}
            <Card className="border-amber-200">
              <CardHeader className="pb-3">
                <CardTitle className="font-playfair text-lg text-[#1C1008] flex items-center gap-2">
                  <Clock className="w-5 h-5 text-amber-500" />
                  Upcoming Deliveries
                </CardTitle>
              </CardHeader>
              <CardContent>
                {upcomingOrders.length === 0 ? (
                  <div className="text-center py-6 text-[#8B6914]">
                    <Calendar className="w-8 h-8 mx-auto mb-2 text-amber-300" />
                    <p className="text-sm">No upcoming deliveries</p>
                    {!subscription && (
                      <Button size="sm" className="mt-3 bg-amber-500 text-white" onClick={() => navigate("/subscribe")}>
                        Start a Subscription
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-xl">
                        <div>
                          <div className="font-medium text-[#1C1008] text-sm">#{order.orderNumber}</div>
                          <div className="text-xs text-[#8B6914]">
                            Delivery: {new Date(order.deliveryDate).toLocaleDateString("en-CA", { weekday: "long", month: "short", day: "numeric" })}
                          </div>
                        </div>
                        <Badge className={STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-800"}>
                          {STATUS_LABELS[order.status] ?? order.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Past Orders */}
            {pastOrders.length > 0 && (
              <Card className="border-amber-200">
                <CardHeader className="pb-3">
                  <CardTitle className="font-playfair text-lg text-[#1C1008] flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    Order History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pastOrders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100">
                        <div>
                          <div className="font-medium text-[#1C1008] text-sm">#{order.orderNumber}</div>
                          <div className="text-xs text-[#8B6914]">
                            {new Date(order.deliveryDate).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-[#1C1008]">${(order.totalCents / 100).toFixed(2)}</span>
                          <Badge className={STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-800"}>
                            {STATUS_LABELS[order.status] ?? order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
