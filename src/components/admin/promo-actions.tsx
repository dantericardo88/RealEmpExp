"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Loader2 } from "lucide-react";
import { createPromotion } from "@/app/actions/admin";

export function AddPromoButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    code: "", name: "", discountType: "percentage",
    discountValue: 10, maxUses: "", expiresAt: "",
  });

  function handleSubmit() {
    if (!form.code || !form.name) return;
    setError("");
    startTransition(async () => {
      const result = await createPromotion({
        code: form.code,
        name: form.name,
        discountType: form.discountType,
        discountValue: form.discountValue,
        maxUses: form.maxUses ? Number(form.maxUses) : undefined,
        expiresAt: form.expiresAt || undefined,
      });
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      setOpen(false);
      setForm({ code: "", name: "", discountType: "percentage", discountValue: 10, maxUses: "", expiresAt: "" });
      router.refresh();
    });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New Promotion</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Promotion</DialogTitle></DialogHeader>
          {error && <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{error}</div>}
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-warm-700">Code</label>
              <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="SUMMER25" />
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">Name</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Summer Sale 25% Off" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-warm-700">Discount Type</label>
                <Select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
                  <option value="percentage">Percentage</option>
                  <option value="fixed_amount">Fixed Amount (cents)</option>
                  <option value="free_delivery">Free Delivery</option>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-warm-700">Value</label>
                <Input type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-warm-700">Max Uses (optional)</label>
                <Input type="number" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium text-warm-700">Expires At (optional)</label>
                <Input type="datetime-local" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
              </div>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={isPending || !form.code || !form.name}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Create
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
