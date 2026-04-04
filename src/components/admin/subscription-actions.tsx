"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Loader2, Pause, Play, XCircle } from "lucide-react";
import { adminPauseSubscription, adminResumeSubscription, adminCancelSubscription } from "@/app/actions/admin";

export function ManageSubscriptionButton({ subscriptionId, currentStatus }: {
  subscriptionId: string; currentStatus: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  function handlePause() {
    setError("");
    startTransition(async () => {
      const res = await adminPauseSubscription(subscriptionId);
      if ("error" in res && res.error) { setError(res.error); return; }
      setOpen(false);
      router.refresh();
    });
  }

  function handleResume() {
    setError("");
    startTransition(async () => {
      const res = await adminResumeSubscription(subscriptionId);
      if ("error" in res && res.error) { setError(res.error); return; }
      setOpen(false);
      router.refresh();
    });
  }

  function handleCancel() {
    setError("");
    startTransition(async () => {
      const res = await adminCancelSubscription(subscriptionId);
      if ("error" in res && res.error) { setError(res.error); return; }
      setOpen(false);
      router.refresh();
    });
  }

  const isActive = currentStatus === "active";
  const isPaused = currentStatus === "paused";
  const canModify = isActive || isPaused;

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>Manage</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage Subscription</DialogTitle>
            <DialogDescription>ID: {subscriptionId.slice(0, 8)}</DialogDescription>
          </DialogHeader>
          {error && <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{error}</div>}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-warm-700">Current Status</label>
              <div className="mt-1"><Badge>{currentStatus}</Badge></div>
            </div>
            {canModify && (
              <div className="flex gap-2">
                {isActive && (
                  <Button variant="outline" onClick={handlePause} disabled={isPending}>
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pause className="h-4 w-4" />}
                    Pause
                  </Button>
                )}
                {isPaused && (
                  <Button onClick={handleResume} disabled={isPending}>
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                    Resume
                  </Button>
                )}
                <Button variant="destructive" onClick={handleCancel} disabled={isPending}>
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                  Cancel
                </Button>
              </div>
            )}
          </div>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
