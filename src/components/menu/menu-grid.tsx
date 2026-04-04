"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { Flame, Leaf, Baby, AlertTriangle, ShoppingCart } from "lucide-react";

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
  const [activeFilter, setActiveFilter] = useState("All");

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

  return (
    <>
      {/* CTA to go build a box */}
      <Card className="border-brand-700 bg-brand-950">
        <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4">
          <div>
            <p className="font-semibold text-warm-900">Ready to order?</p>
            <p className="text-sm text-warm-500">
              Head to the box builder to pick your empanadas and confirm your delivery.
            </p>
          </div>
          <Link href="/box">
            <Button className="shrink-0">
              <ShoppingCart className="h-4 w-4" /> Build Your Box
            </Button>
          </Link>
        </CardContent>
      </Card>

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
            return (
              <Card key={item.id} className={`overflow-hidden ${item.is_sold_out ? "opacity-60" : ""}`}>
                <div className="relative aspect-[4/3] bg-gradient-to-br from-warm-200 to-warm-300">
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
                    <p className="font-semibold text-brand-500">{formatCurrency(product.price_cents)}</p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1 text-xs text-warm-500">
                      <Flame className="h-3 w-3" /> {spiceLabels[product.spice_level] ?? product.spice_level}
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

                  {!item.is_sold_out && (
                    <Link href="/box" className="mt-4 block">
                      <Button className="w-full" size="sm">
                        <ShoppingCart className="h-4 w-4" /> Add in Box Builder
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
