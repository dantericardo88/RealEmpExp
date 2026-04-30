/**
 * Maximum empanadas per pickup order. Set one below the catering
 * Starter Package floor (50 units @ $2.50/ea) so anyone ordering 50+
 * is routed to /catering, where we can plan kitchen capacity, charge
 * a deposit, and require 48–72 hour notice.
 */
export const MAX_PICKUP_QUANTITY = 49;

/**
 * Catering minimum. Quote requests must include at least this many
 * empanadas. Smaller orders should use /menu pickup (cap 49).
 */
export const CATERING_MIN_QUANTITY = 50;

/**
 * Catering tier pricing (per-empanada cents). Mirrors the published
 * packages on /catering:
 *   Starter (50–99):    $2.50
 *   Royal+  (100+):     $2.25
 *
 * Used by both the customer-facing quote form (live estimate) and
 * the server action (estimate stored on the lead row).
 */
export function tierCentsPerEmpanada(totalQty: number): number {
  if (totalQty >= 100) return 225;
  return 250;
}
