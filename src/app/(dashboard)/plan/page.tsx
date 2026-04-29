"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { Check, ChevronRight, Package, Loader2, Calendar } from "lucide-react";
import { createPlanDraft, createSubscription } from "@/app/actions/subscription";
import { createCheckoutSession } from "@/app/actions/checkout";
import type { PlanSize, PlanCadence } from "@/types/database";

const plans: { size: PlanSize; label: string; priceCents: number; perItemCents: number; desc: string; popular?: boolean }[] = [
  { size: 12, label: "Starter", priceCents: 3599, perItemCents: 300, desc: "Perfect for 1-2 people" },
  { size: 24, label: "Family", priceCents: 5999, perItemCents: 250, desc: "Great for families", popular: true },
  { size: 36, label: "Party", priceCents: 7999, perItemCents: 222, desc: "Stock up & share" },
];

const cadences: { value: PlanCadence; label: string; desc: string }[] = [
  { value: "weekly", label: "Weekly", desc: "Never run out — fresh box every week" },
  { value: "biweekly", label: "Every 2 Weeks", desc: "Perfect balance of fresh and flexible" },
  { value: "monthly", label: "Monthly", desc: "A special treat once a month" },
];

const STEP_LABELS = ["Plan Size", "Frequency", "First Delivery", "Confirm"] as const;

/* Compute the next N Wednesdays (UTC-naive, treated as local-date strings). */
function nextWednesdays(count: number): { iso: string; label: string }[] {
  const today = new Date();
  const result: { iso: string; label: string }[] = [];
  const fmt = new Intl.DateTimeFormat("en-CA", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const probe = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  // Advance to the next Wednesday strictly after today (give the kitchen a day at minimum)
  do {
    probe.setDate(probe.getDate() + 1);
  } while (probe.getDay() !== 3); // 0=Sun, 3=Wed

  for (let i = 0; i < count; i++) {
    const yyyy = probe.getFullYear();
    const mm = String(probe.getMonth() + 1).padStart(2, "0");
    const dd = String(probe.getDate()).padStart(2, "0");
    result.push({ iso: `${yyyy}-${mm}-${dd}`, label: fmt.format(probe) });
    probe.setDate(probe.getDate() + 7);
  }
  return result;
}

export default function PlanPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [step, setStep] = useState(0);
  const [selectedSize, setSelectedSize] = useState<PlanSize | null>(null);
  const [selectedCadence, setSelectedCadence] = useState<PlanCadence>("weekly");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [error, setError] = useState("");

  const wednesdays = useMemo(() => nextWednesdays(4), []);
  const selectedPlan = plans.find((p) => p.size === selectedSize);
  const selectedDateLabel = wednesdays.find((w) => w.iso === selectedDate)?.label ?? "";

  async function handleConfirm() {
    if (!selectedSize || !selectedPlan || !selectedDate) return;
    setError("");

    startTransition(async () => {
      const draftResult = await createPlanDraft({
        planSize: selectedSize,
        cadence: selectedCadence,
        deliveryDay: "wednesday",
        firstDeliveryDate: selectedDate,
      });

      if ("error" in draftResult && draftResult.error) {
        setError(draftResult.error);
        return;
      }

      const subResult = await createSubscription({
        planDraftId: draftResult.data!.id,
      });

      if ("error" in subResult && subResult.error) {
        setError(subResult.error);
        return;
      }

      const checkoutResult = await createCheckoutSession({
        subscriptionId: subResult.data!.id,
        planSize: selectedSize,
        priceCents: selectedPlan.priceCents,
        cadence: selectedCadence,
      });

      if ("error" in checkoutResult && checkoutResult.error) {
        setError(checkoutResult.error);
        return;
      }

      if (checkoutResult.url) {
        window.location.href = checkoutResult.url;
      }
    });
  }

  function handleNext() {
    if (step === 3) {
      handleConfirm();
    } else {
      setStep(Math.min(3, step + 1));
    }
  }

  const canAdvance =
    (step === 0 && !!selectedSize) ||
    (step === 1) ||
    (step === 2 && !!selectedDate) ||
    (step === 3);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-warm-900">Build your perfect plan</h1>
        <p className="mt-1 text-sm text-warm-500">
          Three quick choices and you&apos;re done. Fresh empanadas, on your schedule.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{error}</div>
      )}

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {STEP_LABELS.map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                i <= step ? "bg-brand-600 text-white" : "bg-warm-100 text-warm-400"
              }`}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className={`text-sm hidden sm:block ${i <= step ? "text-warm-900 font-medium" : "text-warm-400"}`}>
              {label}
            </span>
            {i < 3 && <ChevronRight className="h-4 w-4 text-warm-300" />}
          </div>
        ))}
      </div>

      {/* Step 0: Plan Size */}
      {step === 0 && (
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.size}
              className={`cursor-pointer transition-all ${
                selectedSize === plan.size
                  ? "border-brand-500 ring-2 ring-brand-500"
                  : "hover:border-warm-300"
              } ${plan.popular ? "relative" : ""}`}
              onClick={() => setSelectedSize(plan.size)}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge>Most Popular</Badge>
                </div>
              )}
              <CardContent className="p-6 text-center">
                <Package className="mx-auto h-10 w-10 text-brand-500" />
                <h3 className="mt-3 text-lg font-bold text-warm-900">{plan.label}</h3>
                <p className="text-sm text-warm-500">{plan.desc}</p>
                <div className="mt-4">
                  <span className="text-3xl font-bold text-warm-900">{formatCurrency(plan.priceCents)}</span>
                  <span className="text-sm text-warm-400">/delivery</span>
                </div>
                <p className="mt-1 text-sm text-warm-500">
                  {formatCurrency(plan.perItemCents)}/empanada &middot; {plan.size} total
                </p>
                {selectedSize === plan.size && (
                  <div className="mt-3">
                    <Check className="mx-auto h-6 w-6 text-brand-500" />
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Step 1: Cadence */}
      {step === 1 && (
        <div className="grid gap-4 md:grid-cols-3">
          {cadences.map((c) => (
            <Card
              key={c.value}
              className={`cursor-pointer transition-all ${
                selectedCadence === c.value
                  ? "border-brand-500 ring-2 ring-brand-500"
                  : "hover:border-warm-300"
              }`}
              onClick={() => setSelectedCadence(c.value)}
            >
              <CardContent className="p-6 text-center">
                <h3 className="text-lg font-bold text-warm-900">{c.label}</h3>
                <p className="mt-1 text-sm text-warm-500">{c.desc}</p>
                {selectedCadence === c.value && (
                  <Check className="mx-auto mt-3 h-6 w-6 text-brand-500" />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Step 2: First Delivery (Wednesdays only) */}
      {step === 2 && (
        <div>
          <p className="mb-4 text-sm text-warm-500">
            We deliver on <span className="font-semibold text-warm-900">Wednesdays</span>. Pick the
            Wednesday you&apos;d like your first box to arrive — every following delivery will be
            scheduled from there based on your cadence.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            {wednesdays.map((w) => (
              <Card
                key={w.iso}
                className={`cursor-pointer transition-all ${
                  selectedDate === w.iso
                    ? "border-brand-500 ring-2 ring-brand-500"
                    : "hover:border-warm-300"
                }`}
                onClick={() => setSelectedDate(w.iso)}
              >
                <CardContent className="p-4 text-center">
                  <Calendar className="mx-auto h-5 w-5 text-brand-500" />
                  <p className="mt-2 font-medium text-warm-900">{w.label}</p>
                  {selectedDate === w.iso && (
                    <Check className="mx-auto mt-2 h-5 w-5 text-brand-500" />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && selectedPlan && (
        <Card>
          <CardContent className="p-8">
            <h2 className="text-xl font-bold text-warm-900 text-center">You&apos;re all set</h2>
            <p className="text-sm text-warm-500 text-center mt-1">
              Here&apos;s what you&apos;re getting — hand-crafted empanadas, delivered on your schedule.
            </p>
            <div className="mt-6 space-y-4 max-w-md mx-auto">
              <div className="flex justify-between py-2 border-b border-warm-100">
                <span className="text-warm-500">Plan</span>
                <span className="font-medium">{selectedPlan.label} ({selectedPlan.size} empanadas)</span>
              </div>
              <div className="flex justify-between py-2 border-b border-warm-100">
                <span className="text-warm-500">Frequency</span>
                <span className="font-medium capitalize">{selectedCadence}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-warm-100">
                <span className="text-warm-500">First Delivery</span>
                <span className="font-medium">{selectedDateLabel}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-warm-100">
                <span className="text-warm-500">Price Per Delivery</span>
                <span className="font-bold text-lg">{formatCurrency(selectedPlan.priceCents)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-warm-500">Price Per Empanada</span>
                <span className="font-medium">{formatCurrency(selectedPlan.perItemCents)}</span>
              </div>
            </div>
            <div className="mt-8 text-center">
              <Button size="lg" onClick={handleConfirm} disabled={isPending}>
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {isPending ? "Redirecting to checkout..." : "Start Subscription"}
                {!isPending && <ChevronRight className="h-4 w-4" />}
              </Button>
              <p className="mt-3 text-xs text-warm-400">
                No commitment. Skip, pause, or cancel anytime. Gluten-free &middot; Halal &middot; Fresh, never frozen.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <div className="flex gap-2">
          {step === 0 ? (
            <Button variant="outline" onClick={() => router.push("/dashboard")}>
              Cancel
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => setStep(Math.max(0, step - 1))}
              disabled={isPending}
            >
              Back
            </Button>
          )}
        </div>
        <Button
          onClick={handleNext}
          disabled={!canAdvance || isPending}
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {step === 3 ? "Confirm & Continue" : "Next"}
          {!isPending && <ChevronRight className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}
