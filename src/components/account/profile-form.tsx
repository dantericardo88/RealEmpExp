"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateProfile } from "@/app/actions/support";
import { Loader2, Check } from "lucide-react";

export function AccountProfileForm({ fullName, email, phone, timezone }: {
  fullName: string; email: string; phone: string; timezone: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(fullName);
  const [ph, setPh] = useState(phone);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(false);
    startTransition(async () => {
      await updateProfile({ fullName: name, phone: ph });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-warm-700">Full Name</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="text-sm font-medium text-warm-700">Email</label>
          <Input value={email} disabled />
        </div>
        <div>
          <label className="text-sm font-medium text-warm-700">Phone</label>
          <Input value={ph} onChange={(e) => setPh(e.target.value)} placeholder="+1 (555) 000-0000" />
        </div>
        <div>
          <label className="text-sm font-medium text-warm-700">Timezone</label>
          <Input value={timezone} disabled />
        </div>
      </div>
      <Button onClick={handleSave} disabled={isPending}>
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : null}
        {isPending ? "Saving..." : saved ? "Saved!" : "Save Changes"}
      </Button>
    </div>
  );
}
