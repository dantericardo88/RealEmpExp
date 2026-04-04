"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Archive, Plus, Loader2, Power } from "lucide-react";
import { createProduct, archiveProduct, toggleProductActive } from "@/app/actions/admin";

export function AddProductButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "", slug: "", shortDescription: "", proteinType: "beef",
    spiceLevel: "mild", priceCents: 300, caloriesPerServing: 250,
    proteinGrams: 12, carbsGrams: 24, fatGrams: 14,
    isVegetarian: false, isKidFriendly: false, allergens: "",
  });

  function handleSubmit() {
    if (!form.name || !form.slug) return;
    setError("");
    startTransition(async () => {
      const result = await createProduct({
        ...form,
        allergens: form.allergens ? form.allergens.split(",").map((a) => a.trim()) : [],
      });
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      setOpen(false);
      setForm({ name: "", slug: "", shortDescription: "", proteinType: "beef", spiceLevel: "mild", priceCents: 300, caloriesPerServing: 250, proteinGrams: 12, carbsGrams: 24, fatGrams: 14, isVegetarian: false, isKidFriendly: false, allergens: "" });
      router.refresh();
    });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Add Product</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New Product</DialogTitle></DialogHeader>
          {error && <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{error}</div>}
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            <div>
              <label className="text-sm font-medium text-warm-700">Name</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") })} />
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">Slug</label>
              <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">Description</label>
              <Textarea value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-warm-700">Protein Type</label>
                <Select value={form.proteinType} onChange={(e) => setForm({ ...form, proteinType: e.target.value })}>
                  <option value="beef">Beef</option>
                  <option value="chicken">Chicken</option>
                  <option value="pork">Pork</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="vegan">Vegan</option>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-warm-700">Spice Level</label>
                <Select value={form.spiceLevel} onChange={(e) => setForm({ ...form, spiceLevel: e.target.value })}>
                  <option value="mild">Mild</option>
                  <option value="medium">Medium</option>
                  <option value="hot">Hot</option>
                  <option value="extra_hot">Extra Hot</option>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-warm-700">Price (cents)</label>
                <Input type="number" value={form.priceCents} onChange={(e) => setForm({ ...form, priceCents: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-sm font-medium text-warm-700">Calories</label>
                <Input type="number" value={form.caloriesPerServing} onChange={(e) => setForm({ ...form, caloriesPerServing: Number(e.target.value) })} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-sm font-medium text-warm-700">Protein (g)</label>
                <Input type="number" value={form.proteinGrams} onChange={(e) => setForm({ ...form, proteinGrams: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-sm font-medium text-warm-700">Carbs (g)</label>
                <Input type="number" value={form.carbsGrams} onChange={(e) => setForm({ ...form, carbsGrams: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-sm font-medium text-warm-700">Fat (g)</label>
                <Input type="number" value={form.fatGrams} onChange={(e) => setForm({ ...form, fatGrams: Number(e.target.value) })} />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">Allergens (comma-separated)</label>
              <Input value={form.allergens} onChange={(e) => setForm({ ...form, allergens: e.target.value })} placeholder="Gluten, Dairy" />
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isVegetarian} onChange={(e) => setForm({ ...form, isVegetarian: e.target.checked })} />
                Vegetarian
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isKidFriendly} onChange={(e) => setForm({ ...form, isKidFriendly: e.target.checked })} />
                Kid-Friendly
              </label>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={isPending || !form.name}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Create Product
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function ToggleActiveButton({ productId, isActive }: { productId: string; isActive: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    startTransition(async () => {
      await toggleProductActive(productId, !isActive);
      router.refresh();
    });
  }

  return (
    <Button variant="ghost" size="icon" onClick={handleToggle} disabled={isPending} title={isActive ? "Deactivate" : "Activate"}>
      <Power className={`h-4 w-4 ${isActive ? "text-green-600" : "text-warm-400"}`} />
    </Button>
  );
}

export function ArchiveProductButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleArchive() {
    startTransition(async () => {
      await archiveProduct(productId);
      router.refresh();
    });
  }

  return (
    <Button variant="ghost" size="icon" onClick={handleArchive} disabled={isPending} title="Archive">
      <Archive className="h-4 w-4" />
    </Button>
  );
}
