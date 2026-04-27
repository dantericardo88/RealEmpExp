"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, ChefHat, Loader2 } from "lucide-react";
import { captureLeadEmail } from "@/app/actions/marketing";

export function LeadMagnet() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await captureLeadEmail({ email });
      if ("error" in result && result.error) {
        setError(result.error);
      } else {
        setSubmitted(true);
      }
    });
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-brand-800 bg-brand-950 p-8 text-center">
        <ChefHat className="mx-auto h-10 w-10 text-brand-500" />
        <h3 className="mt-4 text-lg font-semibold text-warm-900">
          Check your inbox!
        </h3>
        <p className="mt-2 text-sm text-warm-600">
          Your free flavor guide is on its way. Welcome to the Real Empanada
          family.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-brand-800 bg-brand-950 p-8">
      <div className="mx-auto max-w-lg text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-500/15 text-brand-500">
          <Mail className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-warm-900">
          Not ready to subscribe yet?
        </h3>
        <p className="mt-2 text-sm text-warm-600">
          Get our free <strong className="text-warm-800">Flavor Guide</strong> — learn which empanada
          matches your taste, plus Mama&apos;s salsa pairing tips. No spam, just
          flavor.
        </p>
        <form
          onSubmit={handleSubmit}
          className="mt-5 flex flex-col gap-2 sm:flex-row"
        >
          <Input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="flex-1"
          />
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending…
              </>
            ) : (
              "Send Me the Guide"
            )}
          </Button>
        </form>
        {error && (
          <p className="mt-2 text-sm text-red-600">{error}</p>
        )}
        <p className="mt-3 text-xs text-warm-500">
          Free. No credit card. Unsubscribe anytime.
        </p>
      </div>
    </div>
  );
}
