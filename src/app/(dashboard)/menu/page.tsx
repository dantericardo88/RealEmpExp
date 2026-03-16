import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { MenuGrid } from "@/components/menu/menu-grid";

export default async function MenuPage() {
  const supabase = await createClient();

  // Get the current published menu window
  const { data: menuWindow } = await supabase
    .from("menu_windows")
    .select("*")
    .eq("status", "published")
    .order("start_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  // Get menu items with products
  const { data: menuItems } = menuWindow
    ? await supabase
        .from("menu_items")
        .select("*, product:products(*)")
        .eq("menu_window_id", menuWindow.id)
        .order("display_order", { ascending: true })
    : { data: [] };

  // Serialize for client component
  const items = (menuItems ?? [])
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
    }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-warm-900">This Week&apos;s Menu</h1>
        {menuWindow ? (
          <p className="mt-1 text-sm text-warm-500">
            {menuWindow.name} &mdash; Pick your favorites before the cutoff and we&apos;ll have them ready for you
          </p>
        ) : (
          <p className="mt-1 text-sm text-warm-500">Our chefs are preparing next week&apos;s lineup. Check back soon!</p>
        )}
      </div>

      {!items.length ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-warm-400">Our chefs are crafting this week&apos;s menu. Check back soon!</p>
          </CardContent>
        </Card>
      ) : (
        <MenuGrid menuItems={items} />
      )}
    </div>
  );
}
