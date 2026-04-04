"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Lock, Loader2 } from "lucide-react";
import { createMenuWindow, publishMenuWindow, lockMenuWindow } from "@/app/actions/admin";

export function AddMenuButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", startDate: "", endDate: "", cutoffAt: "" });

  function handleSubmit() {
    if (!form.name || !form.startDate || !form.endDate || !form.cutoffAt) return;
    setError("");
    startTransition(async () => {
      const result = await createMenuWindow(form);
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      setOpen(false);
      setForm({ name: "", startDate: "", endDate: "", cutoffAt: "" });
      router.refresh();
    });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New Menu Window</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Menu Window</DialogTitle></DialogHeader>
          {error && <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{error}</div>}
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-warm-700">Name</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Week of March 17" />
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">Start Date</label>
              <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">End Date</label>
              <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">Cutoff Date/Time</label>
              <Input type="datetime-local" value={form.cutoffAt} onChange={(e) => setForm({ ...form, cutoffAt: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={isPending || !form.name}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Create
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function PublishMenuButton({ menuId }: { menuId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button size="sm" disabled={isPending} onClick={() => {
      startTransition(async () => {
        await publishMenuWindow(menuId);
        router.refresh();
      });
    }}>
      {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
      Publish
    </Button>
  );
}

export function LockMenuButton({ menuId }: { menuId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button variant="outline" size="sm" disabled={isPending} onClick={() => {
      startTransition(async () => {
        await lockMenuWindow(menuId);
        router.refresh();
      });
    }}>
      {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Lock className="h-3 w-3" />}
      Lock
    </Button>
  );
}
