"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateProfile } from "@/app/actions/support";
import { Loader2, Check } from "lucide-react";

export function AccountAddressForm({ addressLine1, addressLine2, city, province, postalCode }: {
  addressLine1: string; addressLine2: string; city: string; province: string; postalCode: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [a1, setA1] = useState(addressLine1);
  const [a2, setA2] = useState(addressLine2);
  const [c, setC] = useState(city);
  const [prov, setProv] = useState(province);
  const [pc, setPc] = useState(postalCode);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(false);
    startTransition(async () => {
      await updateProfile({
        addressLine1: a1, addressLine2: a2, city: c, province: prov, postalCode: pc,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="text-sm font-medium text-warm-700">Address Line 1</label>
          <Input value={a1} onChange={(e) => setA1(e.target.value)} placeholder="123 Main St" />
        </div>
        <div className="sm:col-span-2">
          <label className="text-sm font-medium text-warm-700">Address Line 2</label>
          <Input value={a2} onChange={(e) => setA2(e.target.value)} placeholder="Apt, Unit, etc." />
        </div>
        <div>
          <label className="text-sm font-medium text-warm-700">City</label>
          <Input value={c} onChange={(e) => setC(e.target.value)} />
        </div>
        <div>
          <label className="text-sm font-medium text-warm-700">Province</label>
          <Input value={prov} onChange={(e) => setProv(e.target.value)} />
        </div>
        <div>
          <label className="text-sm font-medium text-warm-700">Postal Code</label>
          <Input value={pc} onChange={(e) => setPc(e.target.value)} />
        </div>
      </div>
      <Button onClick={handleSave} disabled={isPending}>
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : null}
        {isPending ? "Saving..." : saved ? "Saved!" : "Update Address"}
      </Button>
    </div>
  );
}
