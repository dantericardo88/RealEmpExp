"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, CreditCard } from "lucide-react";
import { createCateringQuoteCheckout } from "@/app/actions/catering";

export function CateringQuotePayButton({ leadId }: { leadId: string }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function pay() {
    setError("");
    startTransition(async () => {
      const result = await createCateringQuoteCheckout(leadId);
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      if (result.url) {
        window.location.href = result.url;
      }
    });
  }

  return (
    <div>
      <Button
        size="lg"
        className="w-full"
        onClick={pay}
        disabled={isPending}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <CreditCard className="h-4 w-4" />
        )}
        {isPending ? "Redirecting…" : "Pay Now"}
      </Button>
      {error && (
        <div className="mt-3 rounded-lg bg-red-500/15 px-3 py-2 text-sm text-red-600">
          {error}
        </div>
      )}
    </div>
  );
}
