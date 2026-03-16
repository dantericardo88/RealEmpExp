"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import {
  Package, X, Shuffle, Sparkles, Check, ChevronRight,
  Plus, AlertCircle, Loader2
} from "lucide-react";
import { createBoxSelection, addSlotToBox, removeSlotFromBox, commitBox } from "@/app/actions/box";
import { createClient } from "@/lib/supabase/client";

interface SlotItem {
  slot_index: number;
  product_id: string;
  name: string;
  price_cents: number;
  spice_level: string;
  is_auto_filled: boolean;
}

interface MenuProduct {
  id: string;
  name: string;
  price_cents: number;
  spice_level: string;
}

export default function BoxPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [boxId, setBoxId] = useState("");
  const [planSize, setPlanSize] = useState(12);
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [menuProducts, setMenuProducts] = useState<MenuProduct[]>([]);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get subscription for plan_size
      const { data: sub } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .in("status", ["active", "pending"])
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (sub) setPlanSize(sub.plan_size);

      // Get current published menu window
      const { data: menuWindow } = await supabase
        .from("menu_windows")
        .select("*")
        .eq("status", "published")
        .order("start_date", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!menuWindow) {
        setLoading(false);
        return;
      }

      // Get available products from menu
      const { data: menuItems } = await supabase
        .from("menu_items")
        .select("*, product:products(*)")
        .eq("menu_window_id", menuWindow.id)
        .eq("is_sold_out", false);

      if (menuItems) {
        setMenuProducts(
          menuItems
            .filter((mi) => mi.product)
            .map((mi) => ({
              id: mi.product.id,
              name: mi.product.name,
              price_cents: mi.product.price_cents,
              spice_level: mi.product.spice_level,
            }))
        );
      }

      // Find or create box selection for this menu window
      let { data: existingBox } = await supabase
        .from("box_selections")
        .select("*")
        .eq("user_id", user.id)
        .eq("menu_window_id", menuWindow.id)
        .eq("is_committed", false)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!existingBox) {
        const result = await createBoxSelection({
          menuWindowId: menuWindow.id,
          subscriptionId: sub?.id,
        });
        if ("error" in result && result.error) {
          setError(result.error);
          setLoading(false);
          return;
        }
        existingBox = result.data;
      }

      if (existingBox) {
        setBoxId(existingBox.id);

        // Load existing slots
        const { data: boxSlots } = await supabase
          .from("box_slots")
          .select("*, product:products(*)")
          .eq("box_selection_id", existingBox.id)
          .order("slot_index", { ascending: true });

        if (boxSlots) {
          setSlots(
            boxSlots.map((s) => ({
              slot_index: s.slot_index,
              product_id: s.product_id,
              name: s.product?.name ?? "Unknown",
              price_cents: s.product?.price_cents ?? 0,
              spice_level: s.product?.spice_level ?? "mild",
              is_auto_filled: s.is_auto_filled,
            }))
          );
        }
      }

      setLoading(false);
    }
    load();
  }, []);

  const filledCount = slots.length;
  const remainingSlots = planSize - filledCount;
  const isComplete = filledCount >= planSize;
  const totalCents = slots.reduce((sum, s) => sum + s.price_cents, 0);

  function handleRemoveSlot(slotIndex: number) {
    if (!boxId) return;
    startTransition(async () => {
      const result = await removeSlotFromBox({ boxSelectionId: boxId, slotIndex });
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      setSlots((prev) => prev.filter((s) => s.slot_index !== slotIndex));
    });
  }

  function handleAutoFill() {
    if (!boxId || menuProducts.length === 0) return;
    startTransition(async () => {
      const newSlots: SlotItem[] = [];
      for (let i = filledCount; i < planSize; i++) {
        const product = menuProducts[i % menuProducts.length];
        const result = await addSlotToBox({
          boxSelectionId: boxId,
          slotIndex: i,
          productId: product.id,
          isAutoFilled: true,
        });
        if ("error" in result && result.error) {
          setError(result.error);
          return;
        }
        newSlots.push({
          slot_index: i,
          product_id: product.id,
          name: product.name,
          price_cents: product.price_cents,
          spice_level: product.spice_level,
          is_auto_filled: true,
        });
      }
      setSlots((prev) => [...prev, ...newSlots]);
    });
  }

  function handleClearAll() {
    if (!boxId) return;
    startTransition(async () => {
      for (const slot of slots) {
        await removeSlotFromBox({ boxSelectionId: boxId, slotIndex: slot.slot_index });
      }
      setSlots([]);
    });
  }

  function handleConfirm() {
    if (!boxId || !isComplete) return;
    startTransition(async () => {
      const result = await commitBox(boxId);
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      router.push("/dashboard");
    });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-warm-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">Build Your Box</h1>
          <p className="mt-1 text-sm text-warm-500">
            Pick {planSize} empanadas for your next delivery — mix and match however you like
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleAutoFill} disabled={isComplete || isPending}>
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Chef&apos;s Picks
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      {/* Progress bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-warm-700">
              {filledCount} of {planSize} slots filled
            </span>
            <span className="text-sm text-warm-500">{formatCurrency(totalCents)} total</span>
          </div>
          <div className="h-3 rounded-full bg-warm-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${isComplete ? "bg-success-500" : "bg-brand-500"}`}
              style={{ width: `${(filledCount / planSize) * 100}%` }}
            />
          </div>
          {isComplete && (
            <div className="mt-2 flex items-center gap-1 text-sm text-success-600">
              <Check className="h-4 w-4" /> Your box is ready! Confirm and we&apos;ll start preparing your empanadas.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Slot grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {slots.map((slot) => (
          <Card key={slot.slot_index} className="relative">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-lg">
                    🥟
                  </div>
                  <div>
                    <p className="font-medium text-warm-900">{slot.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-[10px]">{slot.spice_level}</Badge>
                      {slot.is_auto_filled && (
                        <Badge variant="outline" className="text-[10px]">Auto-filled</Badge>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  className="p-1 text-warm-300 hover:text-error-500"
                  onClick={() => handleRemoveSlot(slot.slot_index)}
                  disabled={isPending}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}

        {Array.from({ length: remainingSlots }).map((_, i) => (
          <Card key={`empty-${i}`} className="border-dashed border-warm-300">
            <CardContent className="flex items-center justify-center p-4 h-full min-h-[80px]">
              <div className="text-center">
                <Plus className="h-5 w-5 text-warm-300 mx-auto" />
                <p className="mt-1 text-xs text-warm-400">Empty slot</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleClearAll} disabled={isPending || slots.length === 0}>
            Clear All
          </Button>
          <Button variant="outline" onClick={handleAutoFill} disabled={isComplete || isPending}>
            <Sparkles className="h-4 w-4" /> Auto-Fill Remaining
          </Button>
        </div>
        <Button disabled={!isComplete || isPending} size="lg" onClick={handleConfirm}>
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
          Confirm Box
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {!isComplete && remainingSlots > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="flex items-center gap-3 p-4">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
            <p className="text-sm text-amber-800">
              {remainingSlots} more slot{remainingSlots > 1 ? "s" : ""} to fill! Can&apos;t decide?{" "}
              <button onClick={handleAutoFill} className="font-medium underline" disabled={isPending}>
                Let Chef&apos;s Picks finish it for you
              </button>
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
