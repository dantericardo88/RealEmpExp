import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { UtensilsCrossed, Wheat, BadgeCheck, Leaf, Truck, MapPin } from "lucide-react";
import { MenuClient, type MenuItem } from "@/components/menu/MenuClient";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Menu — Real Empanada | Authentic Colombian Empanadas",
  description:
    "Browse Real Empanada's full menu. Beef, chicken, cheese, vegetarian, vegan & seasonal empanadas. Bulk pricing: 3 for $10 · 4 for $12 · 6 for $18. Order via UberEats, DoorDash, or subscribe for weekly delivery.",
};

/* ── Static catalogue — always shown as fallback ────────────
   Sourced from the Real Empanada menu board and website.      */

const STATIC_ITEMS: MenuItem[] = [
  /* ─── Core Empanadas ──────────────────────────────────── */
  {
    id: "beef",
    name: "Beef",
    description:
      "Slow-braised seasoned ground beef with potato and traditional Colombian spices in our crispy golden corn shell. The classic.",
    price_cents: 450,
    spice_level: "mild",
    protein_type: "beef",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: [],
    calories: 320,
    image_url: "https://realempanada.com/wp-content/uploads/2025/07/empanada-variety-pack.jpg",
    category: "empanada",
  },
  {
    id: "chicken",
    name: "Chicken",
    description:
      "Tender free-range chicken with aromatic herbs, roasted peppers, and onions. Light, flavourful, satisfying.",
    price_cents: 450,
    spice_level: "mild",
    protein_type: "chicken",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: [],
    calories: 290,
    image_url: "https://realempanada.com/wp-content/uploads/2025/07/empanada-variety-pack.jpg",
    category: "empanada",
  },
  {
    id: "cheese",
    name: "Cheese",
    description:
      "Melted Colombian white cheese in a perfectly crispy golden shell. Simple, perfect, addictive.",
    price_cents: 450,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: ["Dairy"],
    calories: 280,
    image_url: null,
    category: "empanada",
  },
  {
    id: "veggie",
    name: "Veggie",
    description:
      "Fresh seasonal vegetables with herbs and spices in a golden corn shell. Satisfying without the meat.",
    price_cents: 450,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: true,
    is_kid_friendly: true,
    allergens: [],
    calories: 240,
    image_url: null,
    category: "empanada",
  },
  {
    id: "chorizo-cheese",
    name: "Chorizo and Cheese",
    description:
      "Smoky Colombian chorizo with melted cheese — bold, rich, and deeply satisfying.",
    price_cents: 450,
    spice_level: "medium",
    protein_type: "pork",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: ["Dairy"],
    calories: 360,
    image_url: null,
    category: "empanada",
  },
  {
    id: "french-onion",
    name: "French Onion Soup",
    description:
      "Slow-caramelized onions with Gruyère and a hint of white wine — a Colombian twist on a French classic.",
    price_cents: 450,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: ["Dairy", "Alcohol"],
    calories: 310,
    image_url: null,
    category: "empanada",
  },
  {
    id: "banatella-crunch",
    name: "Banatella Crunch",
    description:
      "Sweet ripe banana with Nutella and a crispy golden shell — our signature dessert empanada.",
    price_cents: 450,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: ["Tree Nuts", "Dairy"],
    calories: 340,
    image_url: null,
    category: "empanada",
  },
  {
    id: "christmas-dinner",
    name: "Christmas Dinner",
    description:
      "Seasonal special — roasted turkey, stuffing, and cranberry sauce wrapped in our golden corn shell.",
    price_cents: 450,
    spice_level: "mild",
    protein_type: "poultry",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: [],
    calories: 330,
    image_url: null,
    category: "empanada",
  },
  {
    id: "vegan-christmas",
    name: "Vegan Christmas",
    description:
      "Plant-based holiday filling with roasted vegetables, lentils, and seasonal spices. 100% vegan.",
    price_cents: 450,
    spice_level: "mild",
    protein_type: "vegan",
    is_vegetarian: true,
    is_vegan: true,
    is_kid_friendly: true,
    allergens: [],
    calories: 260,
    image_url: null,
    category: "empanada",
  },
  /* ─── Extras ───────────────────────────────────────────── */
  {
    id: "chicharron-cone",
    name: "Chicharron in a Cone",
    description:
      "Slow-cooked pork belly, grilled crispy, served in a cone with garlic citrus cilantro cream.",
    price_cents: 800,
    spice_level: "mild",
    protein_type: "pork",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: ["Dairy"],
    calories: 380,
    image_url: "https://realempanada.com/wp-content/uploads/2025/07/Chicharron-on-the-b-q.png",
    category: "extras",
  },
  {
    id: "chorizo-cone",
    name: "Chorizo in a Cone",
    description:
      "Grilled Colombian chorizo in a cone with fresh toppings and house-made garlic cream.",
    price_cents: 800,
    spice_level: "medium",
    protein_type: "pork",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: ["Dairy"],
    calories: 350,
    image_url: null,
    category: "extras",
  },
  {
    id: "chicharron-empanada",
    name: "Chicharron + 2 Empanadas",
    description:
      "Crispy pork belly with two empanadas of your choice. The perfect sharing combo.",
    price_cents: 1500,
    spice_level: "mild",
    protein_type: "pork",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: [],
    calories: 720,
    image_url: "https://realempanada.com/wp-content/uploads/2025/07/chicharron-pork-belly-and-empanada-special.jpg",
    category: "extras",
  },
  {
    id: "yuca-fries",
    name: "Yuca Fries & Garlic Sauce",
    description:
      "Crispy yuca fries served with our house-made garlic cilantro sauce. Naturally gluten-free.",
    price_cents: 700,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: ["Dairy"],
    calories: 290,
    image_url: null,
    category: "extras",
  },
  /* ─── Salsas ───────────────────────────────────────────── */
  {
    id: "salsa-mild",
    name: "Mama's Salsa — Mild",
    description: "Mother's secret recipe, made fresh in-house. Cool and flavourful with a gentle heat.",
    price_cents: 175,
    spice_level: "mild",
    is_vegetarian: true,
    is_vegan: true,
    is_kid_friendly: true,
    allergens: [],
    calories: 15,
    image_url: "https://realempanada.com/wp-content/uploads/2025/07/Salsa-jars.png",
    category: "salsa",
  },
  {
    id: "salsa-hot",
    name: "Mama's Salsa — Fire/Fuego",
    description: "The full-heat version of Mama's secret recipe. Not for the faint of heart.",
    price_cents: 175,
    spice_level: "extra_hot",
    is_vegetarian: true,
    is_vegan: true,
    is_kid_friendly: false,
    allergens: [],
    calories: 15,
    image_url: "https://realempanada.com/wp-content/uploads/2025/07/Salsa-jars.png",
    category: "salsa",
  },
  /* ─── Paletas ──────────────────────────────────────────── */
  {
    id: "paleta",
    name: "Tropical Paleta",
    description:
      "Colombian-style frozen fruit bar. Flavours: Strawberry, Pineapple, Mango, Coconut, Guava, Passion Fruit, Blackberry, Soursop, Mamey-Sapote.",
    price_cents: 500,
    spice_level: "mild",
    is_vegetarian: true,
    is_vegan: true,
    is_kid_friendly: true,
    allergens: [],
    calories: 80,
    image_url: "https://realempanada.com/wp-content/uploads/2025/07/5-POPCYCLE-FLAVOURS.jpg",
    category: "paleta",
  },
];

export default async function MenuPage() {
  const supabase = await createClient();

  // Auth check — menu is public, CTAs adapt
  const { data: { user } } = await supabase.auth.getUser();

  // Try to load live menu from DB (public RLS)
  const { data: menuWindow } = await supabase
    .from("menu_windows")
    .select("*")
    .eq("status", "published")
    .order("start_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  let dbItems: MenuItem[] = [];
  if (menuWindow) {
    const { data: rows } = await supabase
      .from("menu_items")
      .select("*, product:products(*)")
      .eq("menu_window_id", menuWindow.id)
      .order("display_order", { ascending: true });

    dbItems = (rows ?? [])
      .filter((r) => r.product)
      .map((r) => ({
        id: r.product.id,
        name: r.product.name,
        description: r.product.short_description ?? "",
        price_cents: r.product.price_cents,
        spice_level: r.product.spice_level ?? "mild",
        protein_type: r.product.protein_type,
        is_vegetarian: r.product.is_vegetarian ?? false,
        is_vegan: false,
        is_kid_friendly: r.product.is_kid_friendly ?? false,
        is_sold_out: r.is_sold_out,
        is_low_stock: r.is_low_stock,
        allergens: r.product.allergens ?? [],
        calories: r.product.calories_per_serving,
        image_url: r.product.image_url,
        category: "empanada",
      }));
  }

  // Use DB items if available, otherwise fall back to static catalogue
  const items: MenuItem[] = dbItems.length > 0 ? dbItems : STATIC_ITEMS;

  return (
    <div>
      {/* ── Header ─────────────────────────────────────── */}
      <section className="bg-warm-100 border-b border-warm-200 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-500">
                {menuWindow?.name ?? "Full Menu"}
              </p>
              <h1 className="mt-2 text-4xl font-bold text-warm-900">
                Real. Fresh. Colombian.
              </h1>
              <p className="mt-3 text-lg text-warm-600 max-w-xl">
                Every empanada hand-crafted with three generations of family recipe.
                Gluten-free corn shell, halal-certified proteins, fresh daily.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm text-warm-500">
                <span className="flex items-center gap-1.5"><Wheat className="h-4 w-4 text-brand-500" /> Gluten-Free</span>
                <span className="flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-brand-500" /> Halal Certified</span>
                <span className="flex items-center gap-1.5"><Leaf className="h-4 w-4 text-brand-500" /> Fresh, Never Frozen</span>
              </div>
            </div>

            {/* Quick order links */}
            <div className="flex flex-wrap gap-2 shrink-0">
              <a href="https://www.ubereats.com/ca/store/real-empanada" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="border-warm-300 text-warm-700 hover:border-brand-400 hover:text-brand-600">
                  <Truck className="h-4 w-4" /> UberEats
                </Button>
              </a>
              <a href="https://www.doordash.com/store/real-empanada" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="border-warm-300 text-warm-700 hover:border-brand-400 hover:text-brand-600">
                  <Truck className="h-4 w-4" /> DoorDash
                </Button>
              </a>
              <a href="https://maps.google.com/?q=4190+Steeles+Ave+West+Unit+B9+Woodbridge+ON" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="border-warm-300 text-warm-700 hover:border-brand-400 hover:text-brand-600">
                  <MapPin className="h-4 w-4" /> Dine In
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pricing tiers banner ───────────────────────── */}
      <section className="border-b border-warm-200 bg-warm-900 py-3">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-sm">
            <span className="text-warm-400 font-semibold uppercase tracking-wider text-xs">Empanada Pricing:</span>
            {[
              "3 for $10", "4 for $12", "6 for $18", "9 for $27", "12 for $36",
              "20–49 @ $2.75", "50–99 @ $2.50", "100+ @ $2.25",
            ].map((t, i) => (
              <span key={t} className={`text-warm-200 font-medium ${i >= 5 ? "text-brand-400 font-semibold" : ""}`}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Interactive menu ───────────────────────────── */}
      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {items.length === 0 ? (
            <Card>
              <CardContent className="py-20 text-center">
                <UtensilsCrossed className="mx-auto h-12 w-12 text-warm-300" />
                <p className="mt-4 text-lg font-semibold text-warm-700">Menu coming soon</p>
                <p className="mt-1 text-warm-400">Our chefs are crafting this week&apos;s lineup.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <a href="https://www.ubereats.com/ca/store/real-empanada" target="_blank" rel="noopener noreferrer">
                    <Button variant="outline">Order on UberEats</Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          ) : (
            <MenuClient items={items} isLoggedIn={!!user} />
          )}
        </div>
      </section>

      {/* ── Catering callout ───────────────────────────── */}
      <section className="border-t border-warm-200 bg-warm-100 py-12">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-warm-900">Ordering for a group or event?</h2>
          <p className="mt-2 text-warm-500">
            50+ empanadas from $2.50 each · 100+ from $2.25 each · Full catering packages available
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/catering">
              <Button size="lg" className="bg-brand-500 text-warm-50 hover:bg-brand-400">
                View Catering Packages
              </Button>
            </Link>
            <a href="tel:+14165754421">
              <Button size="lg" variant="outline">
                Call (416) 575-4421
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
