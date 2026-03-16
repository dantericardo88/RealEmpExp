"use client";

import { useState, useTransition, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { Flame, Leaf, Baby, AlertTriangle, Plus, Loader2, Check } from "lucide-react";
import { addSlotToBox } from "@/app/actions/box";
import { createClient } from "@/lib/supabase/client";

interface Product {
  id: string;
  name: string;
  short_description: string;
  price_cents: number;
  spice_level: string;
  is_vegetarian: boolean;
  is_kid_friendly: boolean;
  image_url: string | null;
  allergens: string[];
  calories_per_serving: number;
  protein_grams: number;
  carbs_grams: number;
  fat_grams: number;
  protein_type: string;
}

interface MenuItem {
  id: string;
  is_sold_out: boolean;
  is_low_stock: boolean;
  product: Product;
}

const spiceLabels: Record<string, string> = {
  mild: "Mild", medium: "Medium", hot: "Hot", extra_hot: "Extra Hot",
};

const FILTERS = ["All", "Beef", "Chicken", "Pork", "Vegetarian", "Mild", "Medium", "Hot", "Kid-Friendly"] as const;

export function MenuGrid({ menuItems }: { menuItems: MenuItem[] }) {
  const [isPending, startTransition] = useTransition();
  const [activeFilter, setActiveFilter] = useState("All");
  const [boxId, setBoxId] = useState<string | null>(null);
  const [addedProductIds, setAddedProductIds] = useState<Set<string>>(new Set());
  const [nextSlotIndex, setNextSlotIndex] = useState(0);

  useEffect(() => {
    async function loadBox() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get current menu window
      const { data: menuWindow } = await supabase
        .from("menu_windows")
        .select("id")
        .eq("status", "published")
        .order("start_date", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!menuWindow) return;

      // Find active box
      const { data: box } = await supabase
        .from("box_selections")
        .select("id")
        .eq("user_id", user.id)
        .eq("menu_window_id", menuWindow.id)
        .eq("is_committed", false)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (box) {
        setBoxId(box.id);
        // Get max slot index
        const { data: slots } = await supabase
          .from("box_slots")
          .select("slot_index")
          .eq("box_selection_id", box.id)
          .order("slot_index", { ascending: false })
          .limit(1);

        if (slots && slots.length > 0) {
          setNextSlotIndex(slots[0].slot_index + 1);
        }
      }
    }
    loadBox();
  }, []);

  const filtered = menuItems.filter((item) => {
    if (activeFilter === "All") return true;
    const p = item.product;
    switch (activeFilter) {
      case "Beef": return p.protein_type === "beef";
      case "Chicken": return p.protein_type === "chicken";
      case "Pork": return p.protein_type === "pork";
      case "Vegetarian": return p.is_vegetarian;
      case "Mild": return p.spice_level === "mild";
      case "Medium": return p.spice_level === "medium";
      case "Hot": return p.spice_level === "hot" || p.spice_level === "extra_hot";
      case "Kid-Friendly": return p.is_kid_friendly;
      default: return true;
    }
  });

  function handleAddToBox(product: Product) {
    if (!boxId) return;
    startTransition(async () => {
      const slotIdx = nextSlotIndex;
      const result = await addSlotToBox({
        boxSelectionId: boxId,
        slotIndex: slotIdx,
        productId: product.id,
      });
      if (!("error" in result)) {
        setAddedProductIds((prev) => new Set(prev).add(product.id));
        setNextSlotIndex(slotIdx + 1);
        setTimeout(() => {
          setAddedProductIds((prev) => {
            const next = new Set(prev);
            next.delete(product.id);
            return next;
          });
        }, 2000);
      }
    });
  }

  return (
    <>
      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
          >
            <Badge
              variant={activeFilter === filter ? "default" : "outline"}
              className="cursor-pointer"
            >
              {filter}
            </Badge>
          </button>
        ))}
      </div>

      {/* Menu grid */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-warm-400">No items match your filter. Try a different one!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const product = item.product;
            const justAdded = addedProductIds.has(product.id);
            return (
              <Card key={item.id} className={`overflow-hidden ${item.is_sold_out ? "opacity-60" : ""}`}>
                <div className="relative aspect-[4/3] bg-gradient-to-br from-brand-100 to-brand-200">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className="text-4xl">🥟</span>
                    </div>
                  )}
                  {item.is_sold_out && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                      <Badge variant="destructive">Sold Out</Badge>
                    </div>
                  )}
                  {item.is_low_stock && !item.is_sold_out && (
                    <div className="absolute top-2 right-2">
                      <Badge variant="warning" className="flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" /> Low Stock
                      </Badge>
                    </div>
                  )}
                </div>

                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-warm-900">{product.name}</h3>
                      <p className="mt-1 text-sm text-warm-500 line-clamp-2">{product.short_description}</p>
                    </div>
                    <p className="font-semibold text-brand-600">{formatCurrency(product.price_cents)}</p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1 text-xs text-warm-500">
                      <Flame className="h-3 w-3" /> {spiceLabels[product.spice_level] ?? product.spice_level}
                    </span>
                    {product.is_vegetarian && (
                      <span className="flex items-center gap-1 text-xs text-green-600">
                        <Leaf className="h-3 w-3" /> Vegetarian
                      </span>
                    )}
                    {product.is_kid_friendly && (
                      <span className="flex items-center gap-1 text-xs text-blue-600">
                        <Baby className="h-3 w-3" /> Kid-Friendly
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex gap-3 text-xs text-warm-400">
                    <span>{product.calories_per_serving} cal</span>
                    <span>{product.protein_grams}g protein</span>
                    <span>{product.carbs_grams}g carbs</span>
                    <span>{product.fat_grams}g fat</span>
                  </div>

                  {product.allergens?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {product.allergens.map((a: string) => (
                        <Badge key={a} variant="destructive" className="text-[10px]">{a}</Badge>
                      ))}
                    </div>
                  )}

                  <Button
                    className="mt-4 w-full"
                    size="sm"
                    disabled={item.is_sold_out || isPending || !boxId}
                    onClick={() => handleAddToBox(product)}
                  >
                    {isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : justAdded ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    {item.is_sold_out ? "Sold Out" : justAdded ? "Added!" : "Add to Box"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
