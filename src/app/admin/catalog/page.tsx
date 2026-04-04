import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flame } from "lucide-react";
import { AddProductButton, ArchiveProductButton, ToggleActiveButton } from "@/components/admin/catalog-actions";
import type { Product } from "@/types/database";

export default async function CatalogPage() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("is_archived", false)
    .order("name", { ascending: true });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">Catalog Management</h1>
          <p className="mt-1 text-sm text-warm-500">Manage empanada products, SKUs, and nutrition info</p>
        </div>
        <AddProductButton />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-warm-100 bg-warm-200">
                  <th className="p-4 text-left font-medium text-warm-500">Product</th>
                  <th className="p-4 text-left font-medium text-warm-500">Protein</th>
                  <th className="p-4 text-left font-medium text-warm-500">Spice</th>
                  <th className="p-4 text-left font-medium text-warm-500">Price</th>
                  <th className="p-4 text-left font-medium text-warm-500">Calories</th>
                  <th className="p-4 text-left font-medium text-warm-500">Status</th>
                  <th className="p-4 text-left font-medium text-warm-500">Tags</th>
                  <th className="p-4 text-right font-medium text-warm-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {!products?.length ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-warm-400">
                      No products yet. Add your first empanada!
                    </td>
                  </tr>
                ) : (
                  products.map((product: Product) => (
                    <tr key={product.id} className="border-b border-warm-200 hover:bg-warm-200">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/15 text-lg">
                            🥟
                          </div>
                          <div>
                            <p className="font-medium text-warm-900">{product.name}</p>
                            <p className="text-xs text-warm-400">{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 capitalize">{product.protein_type}</td>
                      <td className="p-4">
                        <span className="flex items-center gap-1">
                          <Flame className="h-3 w-3 text-red-400" />
                          {product.spice_level}
                        </span>
                      </td>
                      <td className="p-4 font-medium">${(product.price_cents / 100).toFixed(2)}</td>
                      <td className="p-4">{product.calories_per_serving}</td>
                      <td className="p-4">
                        <Badge variant={product.is_active ? "success" : "secondary"}>
                          {product.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {product.is_vegetarian && <Badge variant="outline" className="text-[10px]">Veg</Badge>}
                          {product.is_kid_friendly && <Badge variant="outline" className="text-[10px]">Kid</Badge>}
                          {product.allergens?.slice(0, 2).map((a) => (
                            <Badge key={a} variant="destructive" className="text-[10px]">{a}</Badge>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1">
                          <ToggleActiveButton productId={product.id} isActive={product.is_active} />
                          <ArchiveProductButton productId={product.id} />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
