"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";
import { createBillingPortalSession } from "@/app/actions/billing";

export function BillingPortalButton() {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const result = await createBillingPortalSession();
      if ("url" in result && result.url) {
        window.location.href = result.url;
      }
    });
  }

  return (
    <Button variant="link" size="sm" className="h-auto p-0 mt-1" onClick={handleClick} disabled={isPending}>
      {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
      Update Payment Method <ArrowRight className="h-3 w-3" />
    </Button>
  );
}
