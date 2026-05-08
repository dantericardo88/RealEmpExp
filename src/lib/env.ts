export function appUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL;
  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_APP_URL is not set. " +
      "Set it in .env.local for development (e.g. http://localhost:3000) " +
      "and configure it in your hosting provider for production."
    );
  }
  return url;
}

/**
 * Whether to enable Stripe's automatic_tax on Checkout sessions.
 *
 * Gated on STRIPE_TAX_ENABLED so we can deploy the tax wiring without
 * actually requesting tax from Stripe — `automatic_tax: true` errors out
 * if Stripe Tax hasn't been activated in the dashboard. Flip this env
 * var to "true" once the dashboard side is configured (registration +
 * default tax category).
 *
 * Default: false (no tax). Safe to deploy unset; checkouts run as if
 * the tax wiring was never added.
 */
export function isTaxEnabled(): boolean {
  return process.env.STRIPE_TAX_ENABLED === "true";
}
