"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { pauseSubscription, resumeSubscription, cancelSubscription } from "@/app/actions/subscription";
import { Loader2 } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export function SubscriptionActions({ subscriptionId, status }: {
  subscriptionId: string; status: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [error, setError] = useState("");

  function handlePause() {
    setError("");
    startTransition(async () => {
      const res = await pauseSubscription(subscriptionId);
      if ("error" in res && res.error) { setError(res.error); return; }
      router.refresh();
    });
  }

  function handleResume() {
    setError("");
    startTransition(async () => {
      const res = await resumeSubscription(subscriptionId);
      if ("error" in res && res.error) { setError(res.error); return; }
      router.refresh();
    });
  }

  function handleCancel() {
    setError("");
    startTransition(async () => {
      const res = await cancelSubscription(subscriptionId, cancelReason || undefined);
      if ("error" in res && res.error) { setError(res.error); return; }
      setShowCancel(false);
      router.refresh();
    });
  }

  return (
    <>
      {error && <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{error}</div>}
      <div className="flex gap-2 pt-4">
        {status === "active" ? (
          <Button variant="outline" onClick={handlePause} disabled={isPending}>
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Pause Subscription
          </Button>
        ) : (
          <Button onClick={handleResume} disabled={isPending}>
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Resume Subscription
          </Button>
        )}
        <Button variant="destructive" onClick={() => setShowCancel(true)} disabled={isPending}>
          Cancel Subscription
        </Button>
      </div>

      <Dialog open={showCancel} onOpenChange={setShowCancel}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Subscription</DialogTitle>
            <DialogDescription>
              Are you sure? You can always resubscribe later. We&apos;d love to know why you&apos;re leaving.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Optional: Tell us why you're cancelling..."
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            rows={3}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowCancel(false)}>Keep Subscription</Button>
            <Button variant="destructive" onClick={handleCancel} disabled={isPending}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Confirm Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
