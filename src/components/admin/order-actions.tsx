"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { updateOrderStatus } from "@/app/actions/admin";

/* Status options + labels per order type. Pickup orders skip
 * out_for_delivery (no driver) and rename "delivered" to "Picked Up"
 * since the customer collects in-store. */
const SUBSCRIPTION_STATUSES: { value: string; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "prepared", label: "Prepared" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "failed", label: "Failed" },
  { value: "skipped", label: "Skipped" },
];

const PICKUP_STATUSES: { value: string; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "prepared", label: "Ready for Pickup" },
  { value: "delivered", label: "Picked Up" },
  { value: "failed", label: "Failed" },
];

export function ManageOrderButton({ orderId, currentStatus, orderType }: {
  orderId: string;
  currentStatus: string;
  orderType?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(currentStatus);
  const [error, setError] = useState("");

  const options = orderType === "pickup" ? PICKUP_STATUSES : SUBSCRIPTION_STATUSES;
  const currentLabel = options.find((o) => o.value === currentStatus)?.label ?? currentStatus;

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
              <div className="mt-1"><Badge>{currentLabel}</Badge></div>
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">Update Status</label>
              <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                {options.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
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
