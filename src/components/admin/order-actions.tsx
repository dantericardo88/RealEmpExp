"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { updateOrderStatus } from "@/app/actions/admin";

export function ManageOrderButton({ orderId, currentStatus }: {
  orderId: string; currentStatus: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(currentStatus);
  const [error, setError] = useState("");

  function handleSave() {
    if (status === currentStatus) { setOpen(false); return; }
    setError("");
    startTransition(async () => {
      const res = await updateOrderStatus(orderId, status);
      if ("error" in res && res.error) { setError(res.error); return; }
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>View</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Order {orderId.slice(0, 8)}</DialogTitle></DialogHeader>
          {error && <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{error}</div>}
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-warm-700">Current Status</label>
              <div className="mt-1"><Badge>{currentStatus}</Badge></div>
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">Update Status</label>
              <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="pending">Pending</option>
                <option value="prepared">Prepared</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="failed">Failed</option>
                <option value="skipped">Skipped</option>
              </Select>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setOpen(false)}>Close</Button>
            <Button onClick={handleSave} disabled={isPending || status === currentStatus}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Update Status
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
