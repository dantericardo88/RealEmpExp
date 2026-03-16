"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { skipDelivery } from "@/app/actions/subscription";
import { Loader2, SkipForward, AlertCircle } from "lucide-react";

export function SkipButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleSkip() {
    setError("");
    startTransition(async () => {
      const result = await skipDelivery(orderId);
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div>
      {error && <p className="text-xs text-red-600 mb-1">{error}</p>}
      <Button variant="outline" size="sm" onClick={handleSkip} disabled={isPending}>
        {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <SkipForward className="h-3 w-3" />}
        Skip
      </Button>
    </div>
  );
}

export function ReportIssueButton({ orderId }: { orderId: string }) {
  const router = useRouter();

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => router.push(`/support?order=${orderId}`)}
    >
      <AlertCircle className="h-3 w-3" /> Report Issue
    </Button>
  );
}
