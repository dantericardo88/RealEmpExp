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
  keywords: [
    "Colombian empanada menu Toronto",
    "gluten-free empanada menu GTA",
    "halal empanada flavors Toronto",
    "beef empanada Toronto",
    "chicken empanada Toronto",
    "vegetarian empanada Toronto",
    "vegan empanada Toronto",
    "empanada delivery menu GTA",
  ],
  alternates: { canonical: "https://realempanada.com/menu" },
};

/* ── Static catalogue — always shown as fallback ────────────
   Sourced from the Real Empanada menu board and website.      */

const STATIC_ITEMS: MenuItem[] = [
  /* ───  Empanadas ──────────────────────────────────────────── */
  {
    id: "classic-beef",
    name: "Colombian Beef Empanada",
    description:
      "Ground beef, mashed potatoes, sautéed tomatoes, onions, garlic with traditional Latin seasonings. Mix all the ingredients and add freshly chopped herbs, green onions, and cilantro.",
    price_cents: 400,
    spice_level: "mild",
    protein_type: "beef",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: [],
    calories: 320,
    image_url: "/products/classic-beef.png?v=6aafe0d7",
    category: "empanada",
  },
  {
    id: "classic-chicken",
    name: "Colombian Chicken Empanada",
    description:
      "Ground chicken, mashed potatoes, sautéed tomatoes, onions, garlic with traditional Latin seasonings. Mix all the ingredients and add freshly chopped herbs, green onions, and cilantro.",
    price_cents: 400,
    spice_level: "mild",
    protein_type: "chicken",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: [],
    calories: 320,
    image_url: "/products/classic-chicken.png?v=d2d25666",
    category: "empanada",
  },
  {
    id: "classic-cheese",
    name: "Colombian Cheese Empanada",
    description:
      "Ricotta and Mozzarella Cheese melted in a crispy golden shell",
    price_cents: 400,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: ["Dairy"],
    calories: 320,
    image_url: "/products/classic-cheese.png?v=ea3ef224",
    category: "empanada",
  },
  {
    id: "classic-veggie",
    name: "Colombian Veggie Empanada",
    description:
      "Mashed potatoes, sautéed tomatoes, onions, garlic, cabbage, celery, carrots, zucchini, 5 types of beans, chickpeas with traditional Latin seasonings. Mix all the ingredients and add freshly chopped herbs, green onions, and cilantro.",
    price_cents: 400,
    spice_level: "mild",
    protein_type: "vegan",
    is_vegetarian: true,
    is_vegan: true,
    is_kid_friendly: true,
    allergens: [],
    calories: 320,
    image_url: "/products/classic-veggie.png?v=a1c0754a",
    category: "empanada",
  },
  {
    id: "classic-chorizo",
    name: "Colombian Chorizo and Cheese Empanada",
    description:
      "Colombian chorizo and Mozzarella melted in a cryspy golden blue shell.",
    price_cents: 400,
    spice_level: "mild",
    protein_type: "pork",
    is_vegetarian: true,
    is_vegan: true,
    is_kid_friendly: true,
    allergens: ["Dairy"],
    calories: 320,
    image_url: "/products/classic-chorizo.png?v=3f59d928",
    category: "empanada",
  },
  {
    id: "classic-frenchonion",
    name: "French Onion Soup Empanada",
    description:
      "Caramelized onion, onion broth, gruyere cheese melted in a cryspy golden yellow shell.",
    price_cents: 400,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: true,
    is_kid_friendly: true,
    allergens: ["Dairy"],
    calories: 320,
    image_url: "/products/classic-frenchonion.png?v=8c314277",
    category: "empanada",
  },
  {
    id: "banatella-crunch",
    name: "Banatella Crunch",
    description:
      "Sweet ripe banana with Nutella in a crispy neutral shell — our signature dessert empanada.",
    price_cents: 400,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: ["Tree Nuts", "Dairy"],
    calories: 340,
    image_url: "/products/banana-nutella.png?v=d1e5a3ca",
    category: "empanada",
  },
  {
    id: "christmas-dinner",
    name: "Christmas Dinner",
    description:
      "Seasonal special — roasted chicken, stuffing, and cranberry sauce wrapped in our cryspy red corn shell.",
    price_cents: 450,
    spice_level: "mild",
    protein_type: "chicken",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: ["Gluten"],
    calories: 330,
    image_url: "/products/christmas-dinner.png?v=a9cb7335",
    category: "empanada",
  },
  {
    id: "vegan-christmas",
    name: "Vegan Christmas",
    description:
      "Plant-based holiday filling with roasted vegetables, lentils, and seasonal spices. 100% vegan.",
    price_cents: 400,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: true,
    is_kid_friendly: true,
    allergens: [],
    calories: 260,
    image_url: "/products/christmas-vegan.png?v=6b512c2f",
    category: "empanada",
  },
  /* ───  Mains ──────────────────────────────────────────────── */
  {
    id: "chicharron-yuca",
    name: "Chicharron and yuca fries",
    description:
      "Slow-cooked pork belly, grilled crispy, served with yuca fries and and house-made garlic cream.",
    price_cents: 1500,
    spice_level: "mild",
    protein_type: "pork",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: ["Dairy"],
    calories: 380,
    image_url: "/products/chicharon_yuca_fries.png?v=675677b8",
    category: "mains",
  },
  {
    id: "chorizo-yuca",
    name: "Chorizo and yuca fries",
    description:
      "Grilled Colombian chorizo served with yuca fries and house-made garlic cream.",
    price_cents: 1500,
    spice_level: "mild",
    protein_type: "pork",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: ["Dairy"],
    calories: 350,
    image_url: "/products/chorizo_yuca_fries.png?v=364161cf",
    category: "mains",
  },
  {
    id: "chicharron-empanada",
    name: "Chicharron + Empanadas",
    description:
      "Crispy pork belly (200 grams) served with two empanadas of your choice. The perfect sharing combo.",
    price_cents: 2000,
    spice_level: "mild",
    protein_type: "pork",
    is_vegetarian: false,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: [],
    calories: 720,
    image_url: "/products/chicharon_with_2empanadas.png?v=7818fe5c",
    category: "mains",
  },
  {
    id: "yuca-fries",
    name: "Yuca Fries & Garlic Sauce",
    description:
      "Crispy yuca fries served with our house-made garlic cilantro sauce. Naturally gluten-free.",
    price_cents: 800,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: ["Dairy"],
    calories: 290,
    image_url: "/products/yuca_fries.png?v=98945a3c",
    category: "mains",
  },
  /* ───  Salsas ─────────────────────────────────────────────── */
  {
    id: "salsa-mild-10z",
    name: "Mama's Mild Salsa (1oz)",
    description:
      "Mother's secret recipe, made fresh in-house. Flavourful with a no heat.",
    price_cents: 100,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: [],
    calories: 15,
    image_url: "/products/one_once_mild_salsa.png?v=1545cf63",
    category: "salsa",
  },
  {
    id: "salsa-mh-10z",
    name: "Mama's Medium-Hot Salsa (1oz)",
    description:
      "Mother's secret recipe, made fresh in-house. Cool and flavourful with a gentle heat.",
    price_cents: 100,
    spice_level: "medium",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: [],
    calories: 15,
    image_url: "/products/one_once_mh_salsa.png?v=41b61ad9",
    category: "salsa",
  },
  {
    id: "salsa-hot-1oz",
    name: "Mama's Hot Salsa (1oz)",
    description:
      "The hot version of Mama's secret recipe. Not for the faint of heart.",
    price_cents: 100,
    spice_level: "hot",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: [],
    calories: 15,
    image_url: "/products/one_once_hot_salsa.png?v=c250436b",
    category: "salsa",
  },
  {
    id: "salsa-onfire-1oz",
    name: "Mama's Fire/Fuego Salsa (1oz)",
    description:
      "The full-heat version of Mama's secret recipe. Not for the faint of heart.",
    price_cents: 100,
    spice_level: "extra_hot",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: [],
    calories: 15,
    image_url: "/products/one_once_onfire_salsa.png?v=c1c5a0f3",
    category: "salsa",
  },
  {
    id: "salsa-mild-9oz",
    name: "Mama's Mild Salsa (9oz)",
    description:
      "Mother's secret recipe, made fresh in-house. Flavourful with a no heat.",
    price_cents: 1299,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: [],
    calories: 15,
    image_url: "/products/nine_once_mild_salsa_jar.png?v=340845bc",
    category: "salsa",
  },
  {
    id: "salsa-mh-9oz",
    name: "Mama's Medium-Hot Salsa(9oz)",
    description:
      "Mother's secret recipe, made fresh in-house. Cool and flavourful with a gentle heat.",
    price_cents: 1299,
    spice_level: "medium",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: [],
    calories: 15,
    image_url: "/products/nine_once_mh_salsa_jar.png?v=5b379109",
    category: "salsa",
  },
  {
    id: "salsa-hot-9oz",
    name: "Mama's Hot Salsa (9oz)",
    description:
      "The hot version of Mama's secret recipe. Not for the faint of heart.",
    price_cents: 1299,
    spice_level: "hot",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: [],
    calories: 15,
    image_url: "/products/nine_once_hot_salsa_jar.png?v=c91d9514",
    category: "salsa",
  },
  {
    id: "salsa-onfire-9oz",
    name: "Mama's Fire/Fuego Salsa (9oz)",
    description:
      "The full-heat version of Mama's secret recipe. Not for the faint of heart.",
    price_cents: 1299,
    spice_level: "extra_hot",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: false,
    allergens: [],
    calories: 15,
    image_url: "/products/nine_once_onfire_salsa_jar.png?v=94f3dfef",
    category: "salsa",
  },
  /* ───  Paletas ────────────────────────────────────────────── */
  {
    id: "strawberry-paleta",
    name: "Tropical Strawberry Paleta",
    description:
      "Colombian-style frozen fruit bar. Strawberry flavour.",
    price_cents: 600,
    spice_level: "mild",
    protein_type: "vegetarian",
    is_vegetarian: true,
    is_vegan: false,
    is_kid_friendly: true,
    allergens: [],
    calories: 80,
    image_url: "/products/strawberry_paleta.png?v=8ca6035b",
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
        is_vegan: r.product.is_vegan ?? false,
        is_kid_friendly: r.product.is_kid_friendly ?? false,
        is_sold_out: r.is_sold_out,
        is_low_stock: r.is_low_stock,
        allergens: r.product.allergens ?? [],
        calories: r.product.calories_per_serving,
        image_url: r.product.image_url,
        category: r.product.category ?? "empanada",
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
              <a href="https://maps.app.goo.gl/poDELWKobkaiQC6H9" target="_blank" rel="noopener noreferrer">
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

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Menu",
            name: "Real Empanada Menu",
            description: "Full menu of authentic Colombian empanadas, mains, salsas, and paletas. Gluten-free. Halal certified.",
            url: "https://realempanada.com/menu",
            hasMenuSection: [
              {
                "@type": "MenuSection",
                name: "Empanadas",
                hasMenuItem: items
                  .filter((i) => i.category === "empanada")
                  .map((i) => ({
                    "@type": "MenuItem",
                    name: i.name,
                    description: i.description,
                    offers: {
                      "@type": "Offer",
                      price: (i.price_cents / 100).toFixed(2),
                      priceCurrency: "CAD",
                    },
                    suitableForDiet: [
                      "https://schema.org/GlutenFreeDiet",
                      "https://schema.org/HalalDiet",
                      ...(i.is_vegan ? ["https://schema.org/VeganDiet"] : []),
                      ...(i.is_vegetarian && !i.is_vegan ? ["https://schema.org/VegetarianDiet"] : []),
                    ],
                  })),
              },
              {
                "@type": "MenuSection",
                name: "Mains",
                hasMenuItem: items
                  .filter((i) => i.category === "mains")
                  .map((i) => ({
                    "@type": "MenuItem",
                    name: i.name,
                    description: i.description,
                    offers: {
                      "@type": "Offer",
                      price: (i.price_cents / 100).toFixed(2),
                      priceCurrency: "CAD",
                    },
                  })),
              },
            ],
          }),
        }}
      />
    </div>
  );
}
