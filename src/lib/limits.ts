/**
 * Maximum empanadas per pickup order. Matches the catering threshold
 * (Starter Package starts at 50 units), so anything larger naturally
 * routes to /catering where we can plan kitchen capacity, charge a
 * deposit, and require 48–72 hour notice.
 */
export const MAX_PICKUP_QUANTITY = 50;
