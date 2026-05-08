/* ─── Empanada bulk-tier pricing ────────────────────────────
 *
 * Single source of truth used by the menu cart panel AND the pickup
 * checkout server action. Keeping these in sync was the root of an
 * earlier bug where Stripe charged retail $4/empanada while the cart
 * promised "3 for $10" — moving the calc here means both sides
 * compute identical totals from identical inputs.
 *
 * Pricing rules:
 *   100+    : $2.25/ea (bulk rate)         — handled at catering really
 *    50–99  : $2.50/ea (event rate)        — same
 *    20–49  : $2.75/ea (group rate)
 *    13–19  : $3.00/ea
 *     7–12  : $3.00/ea
 *     4–6   : $3.00/ea
 *       3   : $10.00 fixed                  ← bundle price, not unit
 *     1–2   : $4.50/ea (individual)
 *
 *   Plus fixed bundles for 3, 4, 5, 6, 9 (overrides unit rate).
 */

export const TIERS = [
  { min: 100, centsEach: 225, label: "100+",       badge: "Bulk rate" },
  { min: 50,  centsEach: 250, label: "50–99",      badge: "Event rate" },
  { min: 20,  centsEach: 275, label: "20–49",      badge: "Group rate" },
  { min: 7,   centsEach: 300, label: "7+",         badge: null },
  { min: 4,   centsEach: 300, label: "4–6",        badge: null },
  { min: 3,   centsEach: 334, label: "3 for $10",  badge: null }, // $10 fixed
  { min: 1,   centsEach: 450, label: "Individual", badge: null },
] as const;

/** Fixed bundle totals (override per-unit math for small counts). */
export const BUNDLE_TOTALS: Record<number, number> = {
  3: 1000,   // $10.00
  4: 1200,   // $12.00
  5: 1500,   // $15.00
  6: 1800,   // $18.00
  9: 2700,   // $27.00
};

export type EmpanadaTier = {
  totalCents: number;
  centsEach: number;
  tierLabel: string;
  savingsCents: number;
};

/**
 * Compute the bulk-tier total + per-unit rate for a given empanada
 * quantity. Returns zeros when qty is 0.
 *
 * The cart panel uses this for live-display; createPickupCheckoutSession
 * uses the same return value to size the empanada Stripe line item.
 */
export function calcTotal(qty: number): EmpanadaTier {
  if (qty <= 0) {
    return { totalCents: 0, centsEach: 0, tierLabel: "", savingsCents: 0 };
  }

  let totalCents: number;
  let centsEach: number;
  let tierLabel: string;

  if (qty >= 100) {
    centsEach = 225;
    totalCents = qty * 225;
    tierLabel = "100+ bulk rate";
  } else if (qty >= 50) {
    centsEach = 250;
    totalCents = qty * 250;
    tierLabel = "50–99 event rate";
  } else if (qty >= 20) {
    centsEach = 275;
    totalCents = qty * 275;
    tierLabel = "20–49 group rate";
  } else if (BUNDLE_TOTALS[qty]) {
    totalCents = BUNDLE_TOTALS[qty];
    centsEach = Math.round(totalCents / qty);
    tierLabel = `${qty} for $${(totalCents / 100).toFixed(0)}`;
  } else if (qty >= 7) {
    centsEach = 300;
    totalCents = qty * 300;
    tierLabel = "$3.00 each";
  } else if (qty >= 4) {
    centsEach = 300;
    totalCents = qty * 300;
    tierLabel = "$3.00 each";
  } else {
    // 1–2 individual
    centsEach = 450;
    totalCents = qty * 450;
    tierLabel = "$4.50 each";
  }

  const savingsCents = qty * 450 - totalCents;
  return { totalCents, centsEach, tierLabel, savingsCents };
}
