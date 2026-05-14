import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Package, Plus, X, Check, ChevronLeft, Flame, Leaf, Baby, Info } from "lucide-react";

function getMondayOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

const SPICE_ICONS: Record<string, { icon: typeof Flame; color: string; label: string }> = {
  mild:   { icon: Leaf,  color: "text-green-500",  label: "Mild" },
  medium: { icon: Flame, color: "text-yellow-500", label: "Medium" },
  hot:    { icon: Flame, color: "text-orange-500", label: "Hot" },
  fire:   { icon: Flame, color: "text-red-600",    label: "Fire" },
};

export default function BoxBuilder() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);

  const currentWeek = useMemo(() => {
    const monday = getMondayOfWeek(new Date());
    monday.setDate(monday.getDate() + weekOffset * 7);
    return monday;
  }, [weekOffset]);

  const { data: subscription } = trpc.subscriptions.mySubscription.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: products } = trpc.products.list.useQuery({ category: "empanada" });

  const { data: boxData, refetch: refetchBox } = trpc.box.getWeeklyBox.useQuery(
    { subscriptionId: subscription?.id ?? 0, weekOf: currentWeek },
    { enabled: !!subscription }
  );

  const createBoxMutation = trpc.box.createOrGetWeeklyBox.useMutation({
    onSuccess: () => refetchBox(),
  });

  const setSlotMutation = trpc.box.setSlot.useMutation({
    onSuccess: () => {
      refetchBox();
      setSelectedSlot(null);
      toast.success("Empanada added to your box!");
    },
  });

  const clearSlotMutation = trpc.box.clearSlot.useMutation({
    onSuccess: () => { refetchBox(); toast.success("Slot cleared"); },
  });

  const commitMutation = trpc.box.commitBox.useMutation({
    onSuccess: () => {
      toast.success("Your box is locked in! We'll prepare it for your delivery.");
      refetchBox();
    },
  });

  if (loading) {
    return <div className="min-h-screen bg-[#FEFAF4] flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full" />
    </div>;
  }

  if (!isAuthenticated) {
    return <div className="min-h-screen bg-[#FEFAF4] flex flex-col items-center justify-center gap-4">
      <h2 className="font-playfair text-2xl font-bold text-[#1C1008]">Sign in to build your box</h2>
      <Button className="bg-[#C8860A] text-white" onClick={() => window.location.href = getLoginUrl()}>Sign In</Button>
    </div>;
  }

  if (!subscription) {
    return (
      <div className="min-h-screen bg-[#FEFAF4]">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Package className="w-16 h-16 text-amber-300" />
          <h2 className="font-playfair text-2xl font-bold text-[#1C1008]">No Active Subscription</h2>
          <p className="text-[#8B6914]">Subscribe to start building your weekly box</p>
          <Button className="bg-[#C8860A] text-white" onClick={() => navigate("/subscribe")}>Subscribe Now</Button>
        </div>
        <Footer />
      </div>
    );
  }

  const planSize = subscription.planSize;
  const slots = boxData?.slots ?? [];
  const box = boxData?.box;
  const filledCount = slots.length;
  const isComplete = filledCount === planSize;
  const isLocked = box?.isLocked || box?.isCommitted;

  const getSlotProduct = (slotIndex: number) => {
    const slot = slots.find(s => s.slotIndex === slotIndex);
    if (!slot) return null;
    return products?.find(p => p.id === slot.productId) ?? null;
  };

  const handleSlotClick = (slotIndex: number) => {
    if (isLocked) return;
    const existing = slots.find(s => s.slotIndex === slotIndex);
    if (existing) {
      clearSlotMutation.mutate({ boxSelectionId: box!.id, slotIndex });
    } else {
      setSelectedSlot(slotIndex);
    }
  };

  const handleProductSelect = (productId: number) => {
    if (selectedSlot === null || !box) {
      // Create box first if needed
      createBoxMutation.mutate(
        { subscriptionId: subscription.id, weekOf: currentWeek, planSize },
        {
          onSuccess: (data) => {
            setSlotMutation.mutate({ boxSelectionId: data.box.id, slotIndex: selectedSlot!, productId });
          },
        }
      );
    } else {
      setSlotMutation.mutate({ boxSelectionId: box.id, slotIndex: selectedSlot, productId });
    }
  };

  const handleInitBox = () => {
    createBoxMutation.mutate({ subscriptionId: subscription.id, weekOf: currentWeek, planSize });
  };

  return (
    <div className="min-h-screen bg-[#FEFAF4]">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate("/dashboard")} className="text-[#8B6914] hover:text-[#1C1008] flex items-center gap-1 text-sm">
            <ChevronLeft className="w-4 h-4" /> Dashboard
          </button>
        </div>
        <h1 className="font-playfair text-3xl font-bold text-[#1C1008] mb-1">Build Your Box</h1>
        <p className="text-[#8B6914] mb-6">{subscription.planName} — {planSize} empanadas/week</p>

        {/* Week Selector */}
        <div className="flex items-center gap-4 mb-8 bg-white rounded-xl border border-amber-200 p-4 w-fit">
          <button
            onClick={() => setWeekOffset(w => w - 1)}
            className="text-[#8B6914] hover:text-[#1C1008] disabled:opacity-30"
            disabled={weekOffset <= 0}
          >
            ←
          </button>
          <div className="text-center">
            <div className="font-semibold text-[#1C1008]">
              Week of {currentWeek.toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric" })}
            </div>
            {weekOffset === 0 && <div className="text-xs text-amber-600">Current week</div>}
            {weekOffset === 1 && <div className="text-xs text-green-600">Next week</div>}
          </div>
          <button
            onClick={() => setWeekOffset(w => w + 1)}
            className="text-[#8B6914] hover:text-[#1C1008]"
          >
            →
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Box Slots */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-playfair text-xl font-bold text-[#1C1008]">Your Box</h2>
              <span className="text-sm text-[#8B6914]">{filledCount}/{planSize} filled</span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-amber-100 rounded-full h-2 mb-6">
              <div
                className="bg-amber-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(filledCount / planSize) * 100}%` }}
              />
            </div>

            {!box ? (
              <div className="text-center py-8 border-2 border-dashed border-amber-200 rounded-2xl">
                <Package className="w-10 h-10 text-amber-300 mx-auto mb-3" />
                <p className="text-[#8B6914] mb-4">Start building your box for this week</p>
                <Button
                  className="bg-amber-500 hover:bg-amber-600 text-white"
                  onClick={handleInitBox}
                  disabled={createBoxMutation.isPending}
                >
                  Start Building
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {Array.from({ length: planSize }).map((_, i) => {
                    const product = getSlotProduct(i);
                    const isSelected = selectedSlot === i;
                    return (
                      <button
                        key={i}
                        onClick={() => handleSlotClick(i)}
                        className={`relative aspect-square rounded-xl border-2 transition-all overflow-hidden ${
                          isSelected
                            ? "border-amber-500 shadow-lg scale-105"
                            : product
                            ? "border-amber-300 bg-amber-50"
                            : "border-dashed border-amber-200 hover:border-amber-400"
                        } ${isLocked ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
                      >
                        {product ? (
                          <div className="w-full h-full flex flex-col items-center justify-center p-2">
                            <div className="text-2xl mb-1">🫓</div>
                            <div className="text-xs text-center text-[#1C1008] font-medium leading-tight line-clamp-2">
                              {product.name.replace(" Empanada", "")}
                            </div>
                            {!isLocked && (
                              <div className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                <X className="w-3 h-3 text-white" />
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center">
                            <Plus className={`w-6 h-6 ${isSelected ? "text-amber-500" : "text-amber-300"}`} />
                            <span className="text-xs text-amber-400 mt-1">Slot {i + 1}</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {isLocked ? (
                  <div className="flex items-center gap-2 p-3 bg-green-50 rounded-xl text-green-700 text-sm">
                    <Check className="w-4 h-4" />
                    Box committed! We'll prepare it for your delivery.
                  </div>
                ) : isComplete ? (
                  <Button
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => commitMutation.mutate({ boxSelectionId: box.id })}
                    disabled={commitMutation.isPending}
                  >
                    <Check className="w-4 h-4 mr-2" />
                    {commitMutation.isPending ? "Locking in..." : "Lock In My Box"}
                  </Button>
                ) : (
                  <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-xl text-amber-700 text-sm">
                    <Info className="w-4 h-4" />
                    Add {planSize - filledCount} more empanada{planSize - filledCount !== 1 ? "s" : ""} to complete your box
                  </div>
                )}
              </>
            )}
          </div>

          {/* Product Picker */}
          <div>
            <h2 className="font-playfair text-xl font-bold text-[#1C1008] mb-4">
              {selectedSlot !== null ? `Choose for Slot ${selectedSlot + 1}` : "Available Flavours"}
            </h2>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {products?.map((product) => {
                const spice = SPICE_ICONS[product.spiceLevel ?? "mild"];
                const SpiceIcon = spice.icon;
                return (
                  <button
                    key={product.id}
                    onClick={() => selectedSlot !== null && handleProductSelect(product.id)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                      selectedSlot !== null
                        ? "hover:border-amber-400 hover:bg-amber-50 cursor-pointer border-gray-200"
                        : "border-gray-100 cursor-default"
                    } ${product.isSoldOut ? "opacity-50" : ""}`}
                    disabled={product.isSoldOut || selectedSlot === null}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">🫓</div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-[#1C1008] text-sm">{product.name}</div>
                        <div className="text-xs text-[#8B6914] mt-0.5 line-clamp-1">{product.shortDescription}</div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          <span className={`flex items-center gap-0.5 text-xs ${spice.color}`}>
                            <SpiceIcon className="w-3 h-3" /> {spice.label}
                          </span>
                          {product.isVegetarian && <Badge className="text-xs bg-green-100 text-green-700 py-0">Veg</Badge>}
                          {product.isKidFriendly && <Badge className="text-xs bg-blue-100 text-blue-700 py-0"><Baby className="w-3 h-3" /></Badge>}
                          {product.isGlutenFree && <Badge className="text-xs bg-purple-100 text-purple-700 py-0">GF</Badge>}
                          {product.isHalal && <Badge className="text-xs bg-teal-100 text-teal-700 py-0">Halal</Badge>}
                          {product.isSoldOut && <Badge className="text-xs bg-red-100 text-red-700 py-0">Sold Out</Badge>}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
