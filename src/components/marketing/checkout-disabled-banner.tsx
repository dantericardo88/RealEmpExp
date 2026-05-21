import { isCheckoutEnabled } from "@/lib/env";

export function CheckoutDisabledBanner() {
  if (isCheckoutEnabled()) return null;
  return (
    <div className="bg-amber-500 text-warm-900 text-center text-sm font-medium px-4 py-2">
      <span className="font-semibold">Online ordering is launching soon.</span>{" "}
      To order today, call{" "}
      <a href="tel:+14165754421" className="underline font-semibold">
        (416) 575-4421
      </a>{" "}
      or visit us at 4190 Steeles Ave W, Woodbridge.
    </div>
  );
}
