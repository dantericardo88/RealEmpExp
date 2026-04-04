"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Eye, Loader2 } from "lucide-react";
import { getMenuWindowItems } from "@/app/actions/admin";

interface MenuItem {
  id: string;
  display_order: number;
  is_sold_out: boolean;
  is_low_stock: boolean;
  product: { name: string; price_cents: number; spice_level: string } | null;
}

export function ViewMenuButton({ menuId, menuName }: { menuId: string; menuName: string }) {
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [error, setError] = useState("");

  function handleOpen() {
    setOpen(true);
    setError("");
    startTransition(async () => {
      const res = await getMenuWindowItems(menuId);
      if ("error" in res && res.error) { setError(res.error); return; }
      setItems((res.data ?? []) as MenuItem[]);
    });
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={handleOpen}>
        <Eye className="h-3 w-3" /> View
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{menuName} — Items</DialogTitle></DialogHeader>
          {error && <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{error}</div>}
          {isPending ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-warm-400" /></div>
          ) : items.length === 0 ? (
            <p className="py-4 text-center text-sm text-warm-400">No items in this menu window</p>
          ) : (
            <div className="space-y-2 max-h-[50vh] overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-warm-100 p-3">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">🥟</span>
                    <div>
                      <p className="text-sm font-medium text-warm-900">{item.product?.name ?? "Unknown"}</p>
                      <p className="text-xs text-warm-400">{item.product?.spice_level} &middot; ${((item.product?.price_cents ?? 0) / 100).toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {item.is_sold_out && <Badge variant="destructive" className="text-[10px]">Sold Out</Badge>}
                    {item.is_low_stock && !item.is_sold_out && <Badge variant="warning" className="text-[10px]">Low Stock</Badge>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
