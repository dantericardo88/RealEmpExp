"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Flame, Leaf, Baby, AlertTriangle, ShoppingCart, Truck,
  Package, Plus, Minus, Trash2, UtensilsCrossed, Phone, X, Clock, Loader2,
} from "lucide-react";
import { createPickupCheckoutSession } from "@/app/actions/checkout";
import { MAX_PICKUP_QUANTITY } from "@/lib/limits";

/* ── Types ──────────────────────────────────────────────── */

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price_cents: number;       // base individual price (used for display only)
  spice_level: string;
  protein_type?: string;
  is_vegetarian: boolean;
  is_vegan?: boolean;
  is_kid_friendly: boolean;
  is_sold_out?: boolean;
  is_low_stock?: boolean;
  allergens?: string[];
  calories?: number;
  image_url?: string | null;
  category?: string;         // "empanada" | "extras" | "salsa" | "paleta"
}

/* ── Pricing tiers ──────────────────────────────────────── */

const TIERS = [
  { min: 100, centsEach: 225, label: "100+",    badge: "Bulk rate" },
  { min: 50,  centsEach: 250, label: "50–99",   badge: "Event rate" },
  { min: 20,  centsEach: 275, label: "20–49",   badge: "Group rate" },
  { min: 7,   centsEach: 300, label: "7+",       badge: null },
  { min: 4,   centsEach: 300, label: "4–6",      badge: null },
  { min: 3,   centsEach: 334, label: "3 for $10", badge: null },   // $10 fixed
  { min: 1,   centsEach: 450, label: "Individual", badge: null },
] as const;

// Fixed bundle prices (override per-unit for small counts)
const BUNDLE_TOTALS: Record<number, number> = {
  3: 1000,   // $10.00
  4: 1200,   // $12.00
  5: 1500,   // $15.00
  6: 1800,   // $18.00
  9: 2700,   // $27.00
};

function calcTotal(qty: number): { totalCents: number; centsEach: number; tierLabel: string; savingsCents: number } {
  if (qty === 0) return { totalCents: 0, centsEach: 0, tierLabel: "", savingsCents: 0 };

  let totalCents: number;
  let centsEach: number;
  let tierLabel: string;

  if (qty >= 100) {
    centsEach = 225; totalCents = qty * 225; tierLabel = "100+ bulk rate";
  } else if (qty >= 50) {
    centsEach = 250; totalCents = qty * 250; tierLabel = "50–99 event rate";
  } else if (qty >= 20) {
    centsEach = 275; totalCents = qty * 275; tierLabel = "20–49 group rate";
  } else if (BUNDLE_TOTALS[qty]) {
    totalCents = BUNDLE_TOTALS[qty];
    centsEach = Math.round(totalCents / qty);
    tierLabel = `${qty} for $${(totalCents / 100).toFixed(0)}`;
  } else if (qty > 6) {
    centsEach = 300; totalCents = qty * 300; tierLabel = "$3.00 each";
  } else if (qty >= 4) {
    centsEach = 300; totalCents = qty * 300; tierLabel = "$3.00 each";
  } else {
    centsEach = 450; totalCents = qty * 450; tierLabel = "$4.50 each";
  }

  const savingsCents = qty * 450 - totalCents;
  return { totalCents, centsEach, tierLabel, savingsCents };
}

const fmt = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const fmtRound = (cents: number) => `$${(cents / 100).toFixed(0)}`;

const spiceLabels: Record<string, string> = {
  mild: "Mild", medium: "Medium", hot: "Hot", extra_hot: "Extra Hot",
};

// Two filter groups, separated visually in the UI:
//   * Categories — what kind of product (Empanadas, Mains, Salsas, …)
//   * Cross-cutting — dietary or audience filters (Vegetarian, Vegan, …)
// "All" lives at the end as the reset toggle.
const CATEGORY_FILTERS = [
  "Empanadas",
  "Mains",
  "Salsas",
  "Paletas",
] as const;
const DIETARY_FILTERS = [
  "Vegetarian",
  "Vegan",
  "Kid-Friendly",
  "All",
] as const;

/* ── Component ──────────────────────────────────────────── */

export function MenuClient({
  items,
  isLoggedIn,
}: {
  items: MenuItem[];
  isLoggedIn: boolean;
}) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<string>("Empanadas");
  const [showMobileCart, setShowMobileCart] = useState(false);
  const [pickupOpen, setPickupOpen] = useState(false);
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("12:00");
  const [pickupError, setPickupError] = useState("");
  const [isPending, startTransition] = useTransition();

  /* Cart helpers */
  const cartItems = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ item: items.find((i) => i.id === id)!, qty }))
    .filter((ci) => ci.item);

  const totalQty = cartItems.reduce((s, ci) => s + ci.qty, 0);
  const atCap = totalQty >= MAX_PICKUP_QUANTITY;

  // Pricing splits by category:
  //   * Empanadas use the bulk tier ladder (3 for $10, 4 for $12, etc.)
  //   * Everything else (mains, salsas, paletas) charges flat
  //     price_cents × quantity, no tier discount.
  // We sum the two subtotals for the grand total. Tier-related fields
  // (centsEach / tierLabel / savingsCents / next-tier nudge) only make
  // sense for the empanada portion, so they're computed from empanadaQty.
  const empanadaQty = cartItems
    .filter((ci) => ci.item.category === "empanada")
    .reduce((s, ci) => s + ci.qty, 0);
  const nonEmpanadaCents = cartItems
    .filter((ci) => ci.item.category !== "empanada")
    .reduce((s, ci) => s + ci.item.price_cents * ci.qty, 0);
  const empanadaTier = calcTotal(empanadaQty);
  const totalCents = empanadaTier.totalCents + nonEmpanadaCents;
  const { centsEach, tierLabel, savingsCents } = empanadaTier;

  function add(id: string) {
    setCart((p) => ({ ...p, [id]: (p[id] || 0) + 1 }));
  }
  function remove(id: string) {
    setCart((p) => {
      const next = { ...p };
      if ((next[id] || 0) <= 1) delete next[id];
      else next[id]--;
      return next;
    });
  }
  function clear() { setCart({}); }

  function handlePickupSubmit() {
    setPickupError("");

    if (!pickupDate || !pickupTime) {
      setPickupError("Pick a date and time");
      return;
    }
    // Combine into a local datetime, then ISO. Browsers parse "YYYY-MM-DDTHH:MM"
    // as local time, which is what we want for store-hours pickup.
    const local = new Date(`${pickupDate}T${pickupTime}`);
    if (Number.isNaN(local.getTime())) {
      setPickupError("Invalid date/time");
      return;
    }
    if (local.getTime() < Date.now()) {
      setPickupError("Pickup time must be in the future");
      return;
    }
    // Store hours: Mon–Fri 11–19, Sat 11–18, Sun closed
    const dow = local.getDay(); // 0=Sun..6=Sat
    const hour = local.getHours();
    if (dow === 0) {
      setPickupError("We're closed Sundays. Please pick another day.");
      return;
    }
    const close = dow === 6 ? 18 : 19;
    if (hour < 11 || hour >= close) {
      setPickupError(`Store hours: 11am–${close > 12 ? close - 12 : close}pm. Pick a time inside that range.`);
      return;
    }

    const items = cartItems
      .filter((ci) => ci.qty > 0)
      .map((ci) => ({ productId: ci.item.id, quantity: ci.qty }));

    startTransition(async () => {
      const result = await createPickupCheckoutSession({
        items,
        pickupAt: local.toISOString(),
      });
      if ("error" in result && result.error) {
        setPickupError(result.error);
        return;
      }
      if (result.url) window.location.href = result.url;
    });
  }

  /* Filtered items */
  const filtered = items.filter((item) => {
    switch (filter) {
      case "Empanadas": return item.category === "empanada";
      // Accept legacy "antojitos" / "extras" alongside "mains" so any
      // un-migrated DB rows still group correctly under Mains.
      case "Mains":     return item.category === "mains" || item.category === "antojitos" || item.category === "extras";
      case "Salsas":    return item.category === "salsa";
      case "Paletas":   return item.category === "paleta";
      case "Vegetarian": return item.is_vegetarian;
      case "Vegan":     return item.is_vegan;
      case "Kid-Friendly": return item.is_kid_friendly;
      default: return true;
    }
  });

  /* Subscription button only makes sense when the cart contains
   * empanadas — boxes are empanada-only. */
  const cartHasEmpanadas = cartItems.some((ci) => ci.item.category === "empanada");

  /* Next-tier nudge — only meaningful for empanadas. */
  const nextTierIdx = TIERS.slice().reverse().findIndex((t) => empanadaQty < t.min);
  const nextTier = nextTierIdx >= 0 ? TIERS.slice().reverse()[nextTierIdx] : null;
  const toNextTier = nextTier ? nextTier.min - empanadaQty : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      {/* ── LEFT: Menu ─────────────────────────────────── */}
      <div className="space-y-6">
        {/* Filters — categories | dietary, separated by a divider */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}>
              <Badge variant={filter === f ? "default" : "outline"} className="cursor-pointer text-sm px-3 py-1">
                {f}
              </Badge>
            </button>
          ))}
          <span aria-hidden="true" className="mx-2 h-6 w-px bg-warm-300" />
          {DIETARY_FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}>
              <Badge variant={filter === f ? "default" : "outline"} className="cursor-pointer text-sm px-3 py-1">
                {f}
              </Badge>
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => {
            const qty = cart[item.id] || 0;
            return (
              <Card
                key={item.id}
                className={`overflow-hidden transition-all duration-200 hover:shadow-md ${
                  qty > 0 ? "ring-2 ring-brand-500 shadow-md" : ""
                } ${item.is_sold_out ? "opacity-60" : ""}`}
              >
                {/* Photo — paleta photos are inherently portrait
                 * (3:4) so the card matches that ratio for them; the
                 * other categories use the standard 4:3 landscape. */}
                <div
                  className={
                    "relative bg-warm-100 " +
                    (item.category === "paleta" ? "aspect-[3/4]" : "aspect-[4/3]")
                  }
                >
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-5xl">
                      {item.category === "salsa" ? "🫙" :
                       item.category === "paleta" ? "🍡" :
                       item.category === "extras" ? "🍖" : "🥟"}
                    </div>
                  )}
                  {item.is_sold_out && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                      <Badge variant="destructive">Sold Out</Badge>
                    </div>
                  )}
                  {item.is_low_stock && !item.is_sold_out && (
                    <div className="absolute top-2 right-2">
                      <Badge variant="warning" className="flex items-center gap-1 text-xs">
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
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-warm-900 leading-tight">{item.name}</h3>
                    <span className="shrink-0 text-sm font-semibold text-brand-500">
                      {fmt(item.price_cents)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-warm-500 line-clamp-2">{item.description}</p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1 text-xs text-warm-400">
                      <Flame className="h-3 w-3" />
                      {spiceLabels[item.spice_level] ?? item.spice_level}
                    </span>
                    {item.is_vegan && (
                      <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                        <Leaf className="h-3 w-3" /> Vegan
                      </span>
                    )}
                    {!item.is_vegan && item.is_vegetarian && (
                      <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                        <Leaf className="h-3 w-3" /> Vegetarian
                      </span>
                    )}
                    {item.is_kid_friendly && (
                      <span className="flex items-center gap-1 text-xs text-blue-600 font-medium">
                        <Baby className="h-3 w-3" /> Kid-Friendly
                      </span>
                    )}
                  </div>

                  {item.allergens && item.allergens.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {item.allergens.map((a) => (
                        <Badge key={a} variant="destructive" className="text-[10px]">{a}</Badge>
                      ))}
                    </div>
                  )}

                  {/* Quantity controls */}
                  {!item.is_sold_out && (
                    <div className="mt-3">
                      {qty === 0 ? (
                        <Button className="w-full" size="sm" onClick={() => add(item.id)} disabled={atCap}>
                          <Plus className="h-4 w-4" /> Add to Order
                        </Button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" className="h-9 w-9 p-0" onClick={() => remove(item.id)}>
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="flex-1 text-center text-lg font-bold text-warm-900">{qty}</span>
                          <Button variant="outline" size="sm" className="h-9 w-9 p-0" onClick={() => add(item.id)} disabled={atCap}>
                            <Plus className="h-4 w-4" />
                          </Button>
                          <span className="ml-1 text-sm font-semibold text-brand-500">
                            {fmt(item.price_cents * qty)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* ── RIGHT: Cart + Pricing (desktop) ─────────────── */}
      <div className="hidden lg:block">
        <div className="sticky top-24 space-y-4">
          <CartPanel
            cartItems={cartItems}
            totalQty={totalQty}
            empanadaQty={empanadaQty}
            nonEmpanadaCents={nonEmpanadaCents}
            totalCents={totalCents}
            centsEach={centsEach}
            tierLabel={tierLabel}
            savingsCents={savingsCents}
            toNextTier={toNextTier}
            nextTier={nextTier}
            isLoggedIn={isLoggedIn}
            atCap={atCap}
            cartHasEmpanadas={cartHasEmpanadas}
            onRemove={remove}
            onAdd={add}
            onClear={clear}
            onPickup={() => setPickupOpen(true)}
          />
        </div>
      </div>

      {/* ── MOBILE: Floating cart button ─────────────────── */}
      {totalQty > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-30 lg:hidden">
          <Button
            className="w-full shadow-xl shadow-black/20 text-base"
            size="lg"
            onClick={() => setShowMobileCart(true)}
          >
            <ShoppingCart className="h-4 w-4" />
            View Order ({totalQty} items)
            <span className="ml-auto font-bold">{fmtRound(totalCents)}</span>
          </Button>
        </div>
      )}

      {/* ── MOBILE: Cart drawer ───────────────────────────── */}
      {showMobileCart && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowMobileCart(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-warm-50 p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-warm-900">Your Order</h2>
              <button onClick={() => setShowMobileCart(false)} className="p-1 text-warm-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <CartPanel
              cartItems={cartItems}
              totalQty={totalQty}
              empanadaQty={empanadaQty}
              nonEmpanadaCents={nonEmpanadaCents}
              totalCents={totalCents}
              centsEach={centsEach}
              tierLabel={tierLabel}
              savingsCents={savingsCents}
              toNextTier={toNextTier}
              nextTier={nextTier}
              isLoggedIn={isLoggedIn}
              atCap={atCap}
              cartHasEmpanadas={cartHasEmpanadas}
              onRemove={remove}
              onAdd={add}
              onClear={clear}
              onPickup={() => { setShowMobileCart(false); setPickupOpen(true); }}
            />
          </div>
        </div>
      )}

      {/* Pickup time picker dialog */}
      <Dialog open={pickupOpen} onOpenChange={setPickupOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pick up your order</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-lg bg-warm-100 p-3 text-sm">
              <p className="font-medium text-warm-900">Pickup at our Woodbridge kitchen</p>
              <p className="mt-0.5 text-warm-500">
                4190 Steeles Ave W, Unit B9 · Mon–Fri 11am–7pm · Sat 11am–6pm
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-warm-700">Date</label>
                <Input
                  type="date"
                  value={pickupDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setPickupDate(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-warm-700">Time</label>
                <Input
                  type="time"
                  step={1800}
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-between rounded-lg bg-warm-100 p-3 text-sm">
              <span className="text-warm-500">{totalQty} item{totalQty === 1 ? "" : "s"}</span>
              <span className="font-bold text-brand-600">{fmt(totalCents)}</span>
            </div>
            {pickupError && (
              <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-500">{pickupError}</div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPickupOpen(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button onClick={handlePickupSubmit} disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Continue to Payment
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── Cart Panel ──────────────────────────────────────────── */

type Tier = typeof TIERS[number];

function CartPanel({
  cartItems, totalQty, empanadaQty, nonEmpanadaCents, totalCents, centsEach, tierLabel, savingsCents,
  toNextTier, nextTier, isLoggedIn, atCap, cartHasEmpanadas, onRemove, onAdd, onClear, onPickup,
}: {
  cartItems: { item: MenuItem; qty: number }[];
  totalQty: number;
  empanadaQty: number;
  nonEmpanadaCents: number;
  totalCents: number;
  centsEach: number;
  tierLabel: string;
  savingsCents: number;
  toNextTier: number;
  nextTier: Tier | null;
  isLoggedIn: boolean;
  atCap: boolean;
  cartHasEmpanadas: boolean;
  onRemove: (id: string) => void;
  onAdd: (id: string) => void;
  onClear: () => void;
  onPickup: () => void;
}) {
  const fmt = (c: number) => `$${(c / 100).toFixed(2)}`;
  const fmtR = (c: number) => `$${(c / 100).toFixed(0)}`;

  return (
    <div className="space-y-4">
      {/* Pricing tiers reference */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-warm-600 mb-3">Pricing Tiers</h3>
          <div className="space-y-1.5">
            {[
              { qty: "3",    price: "$10",         each: "$3.33" },
              { qty: "4",    price: "$12",         each: "$3.00" },
              { qty: "6",    price: "$18",         each: "$3.00" },
              { qty: "9",    price: "$27",         each: "$3.00" },
              { qty: "12",   price: "$36",         each: "$3.00" },
              { qty: "20–49", price: "$2.75/ea",   each: null },
              { qty: "50–99", price: "$2.50/ea",   each: null },
              { qty: "100+",  price: "$2.25/ea",   each: null },
            ].map((t) => {
              const isActive =
                (t.qty === "3" && totalQty === 3) ||
                (t.qty === "4" && totalQty === 4) ||
                (t.qty === "6" && totalQty === 6) ||
                (t.qty === "9" && totalQty === 9) ||
                (t.qty === "12" && totalQty === 12) ||
                (t.qty === "20–49" && totalQty >= 20 && totalQty <= 49) ||
                (t.qty === "50–99" && totalQty >= 50 && totalQty <= 99) ||
                (t.qty === "100+" && totalQty >= 100);
              return (
                <div
                  key={t.qty}
                  className={`flex items-center justify-between rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                    isActive
                      ? "bg-brand-500/15 text-brand-600 font-semibold"
                      : "text-warm-600"
                  }`}
                >
                  <span>{t.qty} empanadas</span>
                  <span className="font-medium">{t.price}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Cart contents */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-warm-900 flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-brand-500" />
              Your Order
            </h3>
            {totalQty > 0 && (
              <button onClick={onClear} className="text-xs text-warm-400 hover:text-red-500 flex items-center gap-1">
                <Trash2 className="h-3 w-3" /> Clear
              </button>
            )}
          </div>

          {cartItems.length === 0 ? (
            <div className="py-6 text-center">
              <UtensilsCrossed className="mx-auto h-8 w-8 text-warm-300" />
              <p className="mt-2 text-sm text-warm-400">Add items to see your order</p>
              <p className="mt-1 text-xs text-warm-300">3 for $10 · 4 for $12 · 6 for $18</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {cartItems.map(({ item, qty }) => (
                <div key={item.id} className="flex items-center gap-2 rounded-lg bg-warm-100 px-3 py-2">
                  <span className="flex-1 text-sm font-medium text-warm-800 truncate">{item.name}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onRemove(item.id)}
                      className="flex h-6 w-6 items-center justify-center rounded border border-warm-300 text-warm-500 hover:bg-warm-200"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center text-sm font-bold text-warm-900">{qty}</span>
                    <button
                      onClick={() => onAdd(item.id)}
                      disabled={atCap}
                      className="flex h-6 w-6 items-center justify-center rounded border border-warm-300 text-warm-500 hover:bg-warm-200 disabled:opacity-40 disabled:cursor-not-allowed"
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

      {/* Tier nudge — only relevant when there are empanadas in cart and
       *  we're below the pickup cap (no upside left at the cap). */}
      {empanadaQty > 0 && !atCap && toNextTier > 0 && toNextTier <= 4 && nextTier && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-700">
          Add <strong>{toNextTier} more</strong> to unlock{" "}
          <strong>${(nextTier.centsEach / 100).toFixed(2)}/ea</strong>
          {nextTier.centsEach <= 275 && (
            <span className="ml-1 rounded bg-brand-500 px-1.5 py-0.5 text-[10px] font-bold text-white uppercase">
              {nextTier.centsEach === 225 ? "Bulk" : nextTier.centsEach === 250 ? "Event" : "Group"}
            </span>
          )}
        </div>
      )}

      {/* Cap notice — shown only when the cart hits the pickup limit */}
      {atCap && (
        <div className="rounded-xl border border-warm-300 bg-warm-100 px-4 py-3 text-sm text-warm-700">
          Max <strong>{MAX_PICKUP_QUANTITY}</strong> per pickup. Need more?{" "}
          <Link href="/catering" className="font-semibold text-brand-600 hover:underline">
            Order catering →
          </Link>
        </div>
      )}

      {/* Summary — empanadas (bulk-priced) and other items (per-item) shown separately. */}
      {totalQty > 0 && (
        <Card className="border-brand-300">
          <CardContent className="p-4 space-y-2">
            {empanadaQty > 0 && (
              <>
                <div className="flex justify-between text-sm text-warm-600">
                  <span>Empanadas</span>
                  <span className="font-medium">
                    {empanadaQty} <span className="text-warm-400">·</span>{" "}
                    <span className="text-brand-600">{tierLabel}</span>
                  </span>
                </div>
                {savingsCents > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Empanada savings</span>
                    <span className="font-semibold">{fmt(savingsCents)}</span>
                  </div>
                )}
              </>
            )}
            {nonEmpanadaCents > 0 && (
              <div className="flex justify-between text-sm text-warm-600">
                <span>Other items{empanadaQty > 0 ? "" : ` (${totalQty})`}</span>
                <span className="font-medium">{fmt(nonEmpanadaCents)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-warm-200 pt-2 font-bold text-warm-900">
              <span>Total</span>
              <span className="text-lg text-brand-600">{fmt(totalCents)}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Order actions */}
      {totalQty > 0 && (
        <div className="space-y-2">
          {isLoggedIn ? (
            <>
              <Button className="w-full" size="lg" onClick={onPickup}>
                <Clock className="h-4 w-4" /> Order for Pickup
              </Button>
              {cartHasEmpanadas && (
                <Link href="/box">
                  <Button variant="outline" className="w-full border-warm-300" size="lg">
                    <Package className="h-4 w-4" /> Add to Subscription Box
                  </Button>
                </Link>
              )}
            </>
          ) : (
            <>
              <Link href="/login?next=/menu">
                <Button className="w-full" size="lg">
                  <Clock className="h-4 w-4" /> Sign in to order pickup
                </Button>
              </Link>
              <a href="https://www.ubereats.com/ca/store/real-empanada" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="w-full border-warm-300">
                  <Truck className="h-4 w-4" /> Order on UberEats
                </Button>
              </a>
              <a href="https://www.doordash.com/store/real-empanada" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="w-full border-warm-300">
                  <Truck className="h-4 w-4" /> Order on DoorDash
                </Button>
              </a>
              <a href="tel:+14165754421">
                <Button variant="outline" className="w-full border-warm-300">
                  <Phone className="h-4 w-4" /> Call to Order · (416) 575-4421
                </Button>
              </a>
            </>
          )}
        </div>
      )}

      {!isLoggedIn && totalQty === 0 && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 p-4 text-center">
          <p className="text-sm font-semibold text-warm-800">Want weekly delivery?</p>
          <p className="mt-1 text-xs text-warm-500">Subscribe for fresh empanadas every week. From $2.22/each.</p>
          <Link href="/signup" className="mt-3 block">
            <Button size="sm" className="w-full">Start Subscription</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
