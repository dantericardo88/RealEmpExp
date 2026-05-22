"use client";

import { useState, useEffect, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import {
  Package,
  Sparkles,
  Check,
  ChevronRight,
  Plus,
  Minus,
  AlertCircle,
  Loader2,
  Flame,
  Leaf,
  Baby,
  AlertTriangle,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import {
  createBoxSelection,
  replaceAllSlots,
  commitBox,
} from "@/app/actions/box";
import { createClient } from "@/lib/supabase/client";

/* ── Types ─────────────────────────────────────── */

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

// Cart maps productId → quantity. Salsas use the same shape but live
// in their own state because they're complimentary (price=0) and have
// independent quantity rules (1 free per 3 empanadas).
type Cart = Record<string, number>;

interface SalsaProduct {
  id: string;
  name: string;
  price_cents: number;
}

const spiceLabels: Record<string, string> = {
  mild: "Mild",
  medium: "Medium",
  hot: "Hot",
  extra_hot: "Extra Hot",
};

const FILTERS = [
  "All",
  "Beef",
  "Chicken",
  "Pork",
  "Vegetarian",
  "Mild",
  "Medium",
  "Hot",
  "Kid-Friendly",
] as const;

/* Subscription price the customer paid at checkout, keyed by plan_size.
 * Mirrors the map in actions/box.ts and plan/page.tsx. Per-item product
 * prices are NOT charged for subscribers — every empanada is included
 * in the flat plan price, so we display the plan total here instead of
 * summing the catalogue prices. */
const PLAN_PRICE_CENTS: Record<number, number> = {
  12: 3599,
  24: 5999,
  36: 7999,
};

/* ── Page ──────────────────────────────────────── */

export default function BoxPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [boxId, setBoxId] = useState("");
  const [planSize, setPlanSize] = useState(12);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<Cart>({});
  const [activeFilter, setActiveFilter] = useState("All");
  const [showMobileCart, setShowMobileCart] = useState(false);
  const [confirmStep, setConfirmStep] = useState(false);
  const [saved, setSaved] = useState(false);
  // Complimentary 1oz salsas — 1 free per 3 empanadas. Stored separately
  // from `cart` because the kitchen treats them as gifts, not paid items.
  const [salsas, setSalsas] = useState<SalsaProduct[]>([]);
  const [freeSalsas, setFreeSalsas] = useState<Record<string, number>>({});

  // Load data on mount
  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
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

      // Get available products from menu — empanadas only. Subscription
      // boxes are empanada-exclusive for the main slots; complimentary
      // 1oz salsas (1 free per 3 empanadas) are loaded separately below
      // and ride along as $0 line items on the order.
      const { data: items } = await supabase
        .from("menu_items")
        .select("*, product:products(*)")
        .eq("menu_window_id", menuWindow.id)
        .eq("product.category", "empanada")
        .order("display_order", { ascending: true });

      // Load 1oz salsa flavors directly from products (independent of
      // menu_window because salsas aren't seasonal — they're always
      // available alongside any empanada box). Sort by spice level
      // (mild → medium → hot → extra_hot) so the picker reads naturally
      // and matches the /menu ordering.
      const SPICE_ORDER: Record<string, number> = {
        mild: 1, medium: 2, hot: 3, extra_hot: 4,
      };
      const { data: salsaRows } = await supabase
        .from("products")
        .select("id, name, price_cents, spice_level")
        .eq("category", "salsa");
      if (salsaRows) {
        setSalsas(
          salsaRows
            .filter((s) => /\(1oz\)/i.test(s.name))
            .sort((a, b) => (SPICE_ORDER[a.spice_level] ?? 99) - (SPICE_ORDER[b.spice_level] ?? 99))
            .map((s) => ({ id: s.id, name: s.name, price_cents: s.price_cents }))
        );
      }

      if (items) {
        setMenuItems(
          items
            .filter((mi) => mi.product)
            .map((mi) => ({
              id: mi.id,
              is_sold_out: mi.is_sold_out,
              is_low_stock: mi.is_low_stock,
              product: {
                id: mi.product.id,
                name: mi.product.name,
                short_description: mi.product.short_description,
                price_cents: mi.product.price_cents,
                spice_level: mi.product.spice_level,
                is_vegetarian: mi.product.is_vegetarian,
                is_kid_friendly: mi.product.is_kid_friendly,
                image_url: mi.product.image_url,
                allergens: mi.product.allergens ?? [],
                calories_per_serving: mi.product.calories_per_serving,
                protein_grams: mi.product.protein_grams,
                carbs_grams: mi.product.carbs_grams,
                fat_grams: mi.product.fat_grams,
                protein_type: mi.product.protein_type,
              },
            }))
        );
      }

      // Find or create box selection for this menu window.
      // TODO (Path 2 enhancement): after subscription cycles auto-commit
      // via webhook, /box can't load the committed box for further edits.
      // Loading committed-but-unlocked boxes + in-place commit would let
      // subscribers tweak future deliveries until kitchen-prep starts.
      // Tracked in memory project_subscription_edit_gap.md.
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

        // Load existing slots and convert to cart format
        const { data: boxSlots } = await supabase
          .from("box_slots")
          .select("*, product:products(*)")
          .eq("box_selection_id", existingBox.id)
          .order("slot_index", { ascending: true });

        if (boxSlots && boxSlots.length > 0) {
          const cartFromSlots: Cart = {};
          for (const slot of boxSlots) {
            const pid = slot.product_id;
            cartFromSlots[pid] = (cartFromSlots[pid] || 0) + 1;
          }
          setCart(cartFromSlots);
        }

        // Restore salsa picks from the previous save / webhook carry-over.
        const savedSalsas = (existingBox as unknown as { salsa_selections?: { productId: string; quantity: number }[] }).salsa_selections;
        if (savedSalsas && savedSalsas.length > 0) {
          const next: Record<string, number> = {};
          for (const s of savedSalsas) {
            if (s.quantity > 0) next[s.productId] = s.quantity;
          }
          setFreeSalsas(next);
        }
      }

      setLoading(false);
    }
    load();
  }, []);

  /* ── Cart helpers ────────────────────────────── */

  const totalItems = Object.values(cart).reduce((s, q) => s + q, 0);
  const remaining = planSize - totalItems;
  const isComplete = totalItems >= planSize;
  const isOverfilled = totalItems > planSize;

  // Salsa entitlement — 1 free 1oz salsa per 3 empanadas. Same rule as
  // the pickup flow on /menu so subscribers and pickup customers get a
  // consistent perk.
  const salsaEntitlement = Math.floor(totalItems / 3);
  const salsaClaimed = Object.values(freeSalsas).reduce((s, q) => s + q, 0);
  const salsaRemaining = salsaEntitlement - salsaClaimed;

  // Auto-trim free salsas if the customer removes empanadas and falls
  // below their previously-claimed entitlement (e.g., went from 12 to 9
  // empanadas → 4 salsas → 3 salsas allowed; one gets dropped).
  useEffect(() => {
    setFreeSalsas((prev) => {
      const claimed = Object.values(prev).reduce((s, q) => s + q, 0);
      if (claimed <= salsaEntitlement) return prev;
      const next = { ...prev };
      let toRemove = claimed - salsaEntitlement;
      for (const id of Object.keys(next)) {
        if (toRemove <= 0) break;
        const drop = Math.min(next[id], toRemove);
        next[id] -= drop;
        toRemove -= drop;
        if (next[id] <= 0) delete next[id];
      }
      return next;
    });
  }, [salsaEntitlement]);

  function addFreeSalsa(id: string) {
    if (salsaRemaining <= 0) return;
    setFreeSalsas((p) => ({ ...p, [id]: (p[id] || 0) + 1 }));
    setSaved(false);
  }

  function removeFreeSalsa(id: string) {
    setFreeSalsas((p) => {
      const next = { ...p };
      if (next[id] > 1) next[id]--;
      else delete next[id];
      return next;
    });
    setSaved(false);
  }

  const getProduct = useCallback(
    (productId: string) => menuItems.find((mi) => mi.product.id === productId)?.product,
    [menuItems]
  );

  // Flat subscription price the customer already paid at checkout.
  // We intentionally don't sum per-item product prices here — that would
  // mislead the customer into thinking their selection changes what they pay.
  const planPriceCents = PLAN_PRICE_CENTS[planSize] ?? 0;
  const perEmpanadaCents = planSize > 0 ? Math.round(planPriceCents / planSize) : 0;

  function addToCart(productId: string) {
    if (totalItems >= planSize) return;
    setCart((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }));
    setSaved(false);
  }

  function removeFromCart(productId: string) {
    setCart((prev) => {
      const next = { ...prev };
      if (next[productId] > 1) {
        next[productId]--;
      } else {
        delete next[productId];
      }
      return next;
    });
    setSaved(false);
  }

  function clearCart() {
    setCart({});
    setSaved(false);
  }

  function autoFill() {
    const available = menuItems.filter((mi) => !mi.is_sold_out);
    if (available.length === 0) return;
    const newCart = { ...cart };
    let filled = totalItems;
    let idx = 0;
    while (filled < planSize) {
      const product = available[idx % available.length].product;
      newCart[product.id] = (newCart[product.id] || 0) + 1;
      filled++;
      idx++;
    }
    setCart(newCart);
    setSaved(false);
  }

  /* ── Server sync ─────────────────────────────── */

  function salsaPayload() {
    return Object.entries(freeSalsas)
      .filter(([, q]) => q > 0)
      .map(([productId, quantity]) => ({ productId, quantity }));
  }

  function handleSave() {
    if (!boxId) return;
    startTransition(async () => {
      const items = Object.entries(cart).map(([productId, quantity]) => ({
        productId,
        quantity,
      }));
      const result = await replaceAllSlots({
        boxSelectionId: boxId,
        items,
        salsas: salsaPayload(),
      });
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      setSaved(true);
    });
  }

  function handleConfirm() {
    if (!boxId || !isComplete) return;
    startTransition(async () => {
      // Save first
      const items = Object.entries(cart).map(([productId, quantity]) => ({
        productId,
        quantity,
      }));
      const saveResult = await replaceAllSlots({
        boxSelectionId: boxId,
        items,
        salsas: salsaPayload(),
      });
      if ("error" in saveResult && saveResult.error) {
        setError(saveResult.error);
        return;
      }
      // Then commit
      const result = await commitBox(boxId);
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      router.push("/dashboard");
    });
  }

  /* ── Filtering ───────────────────────────────── */

  const filtered = menuItems.filter((item) => {
    if (item.is_sold_out) return false;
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

  // Cart items with product details
  const cartItems = Object.entries(cart)
    .map(([pid, qty]) => ({ product: getProduct(pid), quantity: qty }))
    .filter((ci) => ci.product) as { product: Product; quantity: number }[];

  // Salsa rows joined to their product metadata for display.
  const salsaRowsForDisplay = Object.entries(freeSalsas)
    .map(([pid, quantity]) => {
      const salsa = salsas.find((s) => s.id === pid);
      return salsa ? { id: salsa.id, name: salsa.name, quantity } : null;
    })
    .filter((row): row is { id: string; name: string; quantity: number } => row !== null);

  /* ── Loading state ───────────────────────────── */

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-warm-400" />
      </div>
    );
  }

  if (!menuItems.length) {
    return (
      <div className="space-y-8">
        <h1 className="text-2xl font-bold text-warm-900">Build Your Box</h1>
        <Card>
          <CardContent className="py-16 text-center">
            <Package className="mx-auto h-12 w-12 text-warm-300" />
            <p className="mt-4 text-warm-400">
              Our chefs are preparing next week&apos;s menu. Check back soon!
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  /* ── Confirm / Review step ───────────────────── */

  if (confirmStep) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-warm-900">Review Your Box</h1>
          <Button variant="outline" size="sm" onClick={() => setConfirmStep(false)}>
            Back to Menu
          </Button>
        </div>

        <Card>
          <CardContent className="divide-y divide-warm-200 p-0">
            {cartItems.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/15 text-lg">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                    ) : (
                      "🥟"
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-warm-900">{product.name}</p>
                    <p className="text-xs text-warm-500">Included in plan</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-warm-900">x{quantity}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {salsaRowsForDisplay.length > 0 && (
          <Card>
            <CardContent className="divide-y divide-warm-200 p-0">
              <div className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-warm-500">
                Complimentary salsas
              </div>
              {salsaRowsForDisplay.map((row) => (
                <div key={row.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 text-lg">
                      🌶️
                    </div>
                    <div>
                      <p className="font-medium text-warm-900">{row.name}</p>
                      <p className="text-xs text-green-500">Free with your box</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-warm-900">x{row.quantity}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Order summary */}
        <Card className="border-brand-700">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between text-sm text-warm-500">
              <span>Items in this box</span>
              <span>{totalItems} of {planSize} empanadas</span>
            </div>
            <div className="flex justify-between text-sm text-warm-500">
              <span>Effective per-empanada</span>
              <span>{formatCurrency(perEmpanadaCents)} each</span>
            </div>
            <div className="border-t border-warm-200 pt-3 flex justify-between font-semibold text-warm-900">
              <span>Plan total</span>
              <span>
                {formatCurrency(planPriceCents)}{" "}
                <span className="text-xs font-normal text-green-500">· paid</span>
              </span>
            </div>
            <p className="text-xs text-warm-400">
              You won&apos;t be charged again for this delivery — your subscription
              covers all {planSize} empanadas regardless of which you pick.
            </p>
          </CardContent>
        </Card>

        {error && (
          <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{error}</div>
        )}

        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setConfirmStep(false)}
          >
            Edit Box
          </Button>
          <Button
            className="flex-1"
            size="lg"
            disabled={!isComplete || isPending}
            onClick={handleConfirm}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            Confirm & Submit
          </Button>
        </div>
      </div>
    );
  }

  /* ── Main layout: Menu + Cart ────────────────── */

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-warm-900">Build Your Box</h1>
        <p className="mt-1 text-sm text-warm-500">
          Pick {planSize} empanadas for your next delivery — mix and match however you like.
          Your {formatCurrency(planPriceCents)} subscription is already paid; every empanada
          is included.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{error}</div>
      )}

      {/* Progress bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-warm-700">
              {totalItems} of {planSize} selected
            </span>
            <span className="text-sm text-warm-500">
              Plan total <span className="font-semibold text-warm-900">{formatCurrency(planPriceCents)}</span>
              <span className="text-warm-400"> · paid</span>
            </span>
          </div>
          <div className="h-3 rounded-full bg-warm-200 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isOverfilled
                  ? "bg-red-500"
                  : isComplete
                    ? "bg-green-500"
                    : "bg-brand-500"
              }`}
              style={{ width: `${Math.min((totalItems / planSize) * 100, 100)}%` }}
            />
          </div>
          {isComplete && !isOverfilled && (
            <div className="mt-2 flex items-center gap-1 text-sm text-green-400">
              <Check className="h-4 w-4" /> Your box is full! Review and confirm below.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Two-column layout */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Left: Menu */}
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((filter) => (
              <button key={filter} onClick={() => setActiveFilter(filter)}>
                <Badge
                  variant={activeFilter === filter ? "default" : "outline"}
                  className="cursor-pointer"
                >
                  {filter}
                </Badge>
              </button>
            ))}
          </div>

          {/* Product grid */}
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((item) => {
              const product = item.product;
              const qty = cart[product.id] || 0;
              const canAdd = totalItems < planSize;

              return (
                <Card
                  key={item.id}
                  className={`overflow-hidden transition-all ${qty > 0 ? "ring-2 ring-brand-500" : ""}`}
                >
                  {/* Image */}
                  <div className="relative aspect-[3/2] bg-gradient-to-br from-warm-200 to-warm-300">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-4xl">🥟</span>
                      </div>
                    )}
                    {item.is_low_stock && (
                      <div className="absolute top-2 right-2">
                        <Badge variant="warning" className="flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" /> Low Stock
                        </Badge>
                      </div>
                    )}
                    {qty > 0 && (
                      <div className="absolute top-2 left-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-warm-50 shadow-lg">
                          {qty}
                        </span>
                      </div>
                    )}
                  </div>

                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-warm-900">{product.name}</h3>
                        <p className="mt-0.5 text-sm text-warm-500 line-clamp-1">
                          {product.short_description}
                        </p>
                      </div>
                      <Badge variant="secondary" className="ml-2 shrink-0 text-[10px]">
                        Included
                      </Badge>
                    </div>

                    {/* Tags */}
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="flex items-center gap-1 text-xs text-warm-500">
                        <Flame className="h-3 w-3" />{" "}
                        {spiceLabels[product.spice_level] ?? product.spice_level}
                      </span>
                      {product.is_vegetarian && (
                        <span className="flex items-center gap-1 text-xs text-green-400">
                          <Leaf className="h-3 w-3" /> Vegetarian
                        </span>
                      )}
                      {product.is_kid_friendly && (
                        <span className="flex items-center gap-1 text-xs text-royal-400">
                          <Baby className="h-3 w-3" /> Kid-Friendly
                        </span>
                      )}
                    </div>

                    {/* Nutrition */}
                    <div className="mt-2 flex gap-3 text-xs text-warm-400">
                      <span>{product.calories_per_serving} cal</span>
                      <span>{product.protein_grams}g protein</span>
                      <span>{product.carbs_grams}g carbs</span>
                    </div>

                    {/* Allergens */}
                    {product.allergens?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {product.allergens.map((a) => (
                          <Badge key={a} variant="destructive" className="text-[10px]">
                            {a}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {/* Quantity controls */}
                    <div className="mt-3 flex items-center gap-2">
                      {qty > 0 ? (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-9 w-9 p-0"
                            onClick={() => removeFromCart(product.id)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-8 text-center font-semibold text-warm-900">
                            {qty}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-9 w-9 p-0"
                            onClick={() => addToCart(product.id)}
                            disabled={!canAdd}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <Button
                          className="w-full"
                          size="sm"
                          onClick={() => addToCart(product.id)}
                          disabled={!canAdd}
                        >
                          <Plus className="h-4 w-4" /> Add to Box
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Right: Cart sidebar (desktop) */}
        <div className="hidden lg:block">
          <div className="sticky top-20 space-y-4">
            <CartPanel
              cartItems={cartItems}
              totalItems={totalItems}
              planSize={planSize}
              planPriceCents={planPriceCents}
              isComplete={isComplete}
              isPending={isPending}
              saved={saved}
              salsas={salsas}
              freeSalsas={freeSalsas}
              salsaEntitlement={salsaEntitlement}
              salsaClaimed={salsaClaimed}
              salsaRemaining={salsaRemaining}
              onAdd={addToCart}
              onRemove={removeFromCart}
              onClear={clearCart}
              onAutoFill={autoFill}
              onAddSalsa={addFreeSalsa}
              onRemoveSalsa={removeFreeSalsa}
              onSave={handleSave}
              onConfirm={() => setConfirmStep(true)}
            />
          </div>
        </div>
      </div>

      {/* Mobile cart button (floating) */}
      <div className="fixed bottom-4 left-4 right-4 lg:hidden z-30">
        <Button
          className="w-full shadow-xl shadow-black/30"
          size="lg"
          onClick={() => setShowMobileCart(true)}
        >
          <ShoppingCart className="h-4 w-4" />
          View Box ({totalItems}/{planSize})
          <span className="ml-auto">{formatCurrency(planPriceCents)}</span>
        </Button>
      </div>

      {/* Mobile cart drawer */}
      {showMobileCart && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setShowMobileCart(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-warm-100 p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-warm-900">Your Box</h2>
              <button
                onClick={() => setShowMobileCart(false)}
                className="p-2 text-warm-400 hover:text-warm-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <CartPanel
              cartItems={cartItems}
              totalItems={totalItems}
              planSize={planSize}
              planPriceCents={planPriceCents}
              isComplete={isComplete}
              isPending={isPending}
              saved={saved}
              salsas={salsas}
              freeSalsas={freeSalsas}
              salsaEntitlement={salsaEntitlement}
              salsaClaimed={salsaClaimed}
              salsaRemaining={salsaRemaining}
              onAdd={addToCart}
              onRemove={removeFromCart}
              onClear={clearCart}
              onAutoFill={autoFill}
              onAddSalsa={addFreeSalsa}
              onRemoveSalsa={removeFreeSalsa}
              onSave={handleSave}
              onConfirm={() => {
                setShowMobileCart(false);
                setConfirmStep(true);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Cart Panel Component ──────────────────────── */

function CartPanel({
  cartItems,
  totalItems,
  planSize,
  planPriceCents,
  isComplete,
  isPending,
  saved,
  salsas,
  freeSalsas,
  salsaEntitlement,
  salsaClaimed,
  salsaRemaining,
  onAdd,
  onRemove,
  onClear,
  onAutoFill,
  onAddSalsa,
  onRemoveSalsa,
  onSave,
  onConfirm,
}: {
  cartItems: { product: Product; quantity: number }[];
  totalItems: number;
  planSize: number;
  planPriceCents: number;
  isComplete: boolean;
  isPending: boolean;
  saved: boolean;
  salsas: SalsaProduct[];
  freeSalsas: Record<string, number>;
  salsaEntitlement: number;
  salsaClaimed: number;
  salsaRemaining: number;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onAutoFill: () => void;
  onAddSalsa: (id: string) => void;
  onRemoveSalsa: (id: string) => void;
  onSave: () => void;
  onConfirm: () => void;
}) {
  const remaining = planSize - totalItems;

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-warm-900 flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-brand-500" />
              Your Box
            </h3>
            <Badge variant={isComplete ? "default" : "outline"}>
              {totalItems}/{planSize}
            </Badge>
          </div>

          {cartItems.length === 0 ? (
            <div className="py-6 text-center">
              <Package className="mx-auto h-10 w-10 text-warm-300" />
              <p className="mt-2 text-sm text-warm-400">
                Your box is empty. Add items from the menu.
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[45vh] overflow-y-auto">
              {cartItems.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 rounded-lg bg-warm-200 p-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-warm-900 truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-warm-500">Included in plan</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-warm-300 text-warm-600 hover:bg-warm-300 transition-colors"
                      onClick={() => onRemove(product.id)}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold text-warm-900">
                      {quantity}
                    </span>
                    <button
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-warm-300 text-warm-600 hover:bg-warm-300 transition-colors disabled:opacity-40"
                      onClick={() => onAdd(product.id)}
                      disabled={totalItems >= planSize}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={onClear}
          disabled={cartItems.length === 0 || isPending}
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={onAutoFill}
          disabled={isComplete || isPending}
        >
          <Sparkles className="h-3.5 w-3.5" /> Auto-Fill
        </Button>
      </div>

      {/* Complimentary salsa picker — 1 free 1oz salsa per 3 empanadas.
          Hidden until the customer earns at least one (3+ empanadas).
          Styled identically to the /menu version so customers see the
          same component whether they're ordering pickup or subscribing. */}
      {salsaEntitlement > 0 && salsas.length > 0 && (
        <Card className="border-brand-300 bg-brand-50/40">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-semibold text-warm-900">
                🎁 Free 1oz salsa{salsaEntitlement > 1 ? "s" : ""}
              </span>
              <span className="text-xs font-medium text-warm-600">
                {salsaClaimed} of {salsaEntitlement} claimed
              </span>
            </div>
            <p className="text-xs text-warm-500">
              {salsaRemaining > 0
                ? `Pick ${salsaRemaining} more flavor${salsaRemaining > 1 ? "s" : ""} on the house — yours with every 3 empanadas.`
                : "All claimed. Add more empanadas to unlock another."}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {salsas.map((salsa) => {
                const claimed = freeSalsas[salsa.id] ?? 0;
                const shortName = salsa.name
                  .replace(/^Mama['’]s\s+/i, "")
                  .replace(/\s*\(1oz\)\s*$/i, "");
                return (
                  <div
                    key={salsa.id}
                    className={
                      "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 " +
                      (claimed > 0 ? "bg-brand-500/15" : "bg-warm-50")
                    }
                  >
                    <span className="flex-1 truncate text-xs font-medium text-warm-800">
                      {shortName}
                    </span>
                    <button
                      onClick={() => onRemoveSalsa(salsa.id)}
                      disabled={claimed === 0}
                      className="flex h-5 w-5 items-center justify-center rounded border border-warm-300 text-warm-500 hover:bg-warm-200 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Minus className="h-2.5 w-2.5" />
                    </button>
                    <span className="w-4 text-center text-xs font-bold text-warm-900">
                      {claimed}
                    </span>
                    <button
                      onClick={() => onAddSalsa(salsa.id)}
                      disabled={salsaRemaining <= 0}
                      className="flex h-5 w-5 items-center justify-center rounded border border-warm-300 text-warm-500 hover:bg-warm-200 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Plus className="h-2.5 w-2.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Remaining slots hint */}
      {remaining > 0 && totalItems > 0 && (
        <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-300">
            {remaining} more slot{remaining > 1 ? "s" : ""} to fill.{" "}
            <button onClick={onAutoFill} className="font-medium underline">
              Let Chef&apos;s Picks finish it
            </button>
          </p>
        </div>
      )}

      {/* Summary */}
      <Card className="border-brand-700">
        <CardContent className="p-4 space-y-2">
          <div className="flex justify-between text-sm text-warm-500">
            <span>Empanadas</span>
            <span>{totalItems} / {planSize}</span>
          </div>
          <div className="border-t border-warm-200 pt-2 flex justify-between font-semibold text-warm-900">
            <span>Plan total</span>
            <span>
              {formatCurrency(planPriceCents)}{" "}
              <span className="text-xs font-normal text-green-500">· paid</span>
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Save / Confirm */}
      <div className="space-y-2">
        <Button
          variant="outline"
          className="w-full"
          onClick={onSave}
          disabled={isPending || cartItems.length === 0}
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : saved ? (
            <Check className="h-4 w-4 text-green-400" />
          ) : (
            <Package className="h-4 w-4" />
          )}
          {saved ? "Saved!" : "Save for Later"}
        </Button>
        <Button
          className="w-full"
          size="lg"
          disabled={!isComplete || isPending}
          onClick={onConfirm}
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
          Review & Confirm
        </Button>
      </div>
    </div>
  );
}
