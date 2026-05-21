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

/**
 * Whether online checkout is enabled. When false, the customer-facing
 * checkout flow is gated: a site-wide banner directs customers to call,
 * the cart's payment button becomes a phone CTA, and the server actions
 * refuse to create Stripe sessions. Lets us deploy the site publicly
 * while finishing the Stripe live-mode switch.
 *
 * NEXT_PUBLIC_ prefix so client components can also gate UI. Default:
 * false (closed by default — must be explicitly enabled). Flip to "true"
 * in Vercel env vars + redeploy once Stripe live mode is verified.
 */
export function isCheckoutEnabled(): boolean {
  return process.env.NEXT_PUBLIC_CHECKOUT_ENABLED === "true";
}
