import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | Real Empanada",
  description: "Terms of service for Real Empanada's subscription, catering, and delivery services.",
  alternates: { canonical: "https://realempanada.com/terms" },
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold text-warm-900">Terms of Service</h1>
      <p className="mt-2 text-sm text-warm-500">Last updated: March 2026</p>

      <div className="mt-8 space-y-6 text-warm-600 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-warm-900">1. Service Overview</h2>
          <p className="mt-2">
            Real Empanada provides a meal subscription service delivering empanadas to customers
            in supported delivery zones across Canada. By using our service, you agree to these terms.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-warm-900">2. Subscriptions</h2>
          <p className="mt-2">
            Subscriptions automatically renew based on your chosen cadence (weekly or biweekly).
            You may pause, skip, or cancel your subscription at any time before the weekly cutoff
            deadline. Changes made after the cutoff apply to the following delivery cycle.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-warm-900">3. Payments & Billing</h2>
          <p className="mt-2">
            Payments are processed via Stripe. You will be charged at the beginning of each delivery
            cycle. Credits and promotional discounts are applied automatically. All prices are in
            Canadian Dollars (CAD) and include applicable taxes.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-warm-900">4. Delivery</h2>
          <p className="mt-2">
            We deliver to addresses within our supported delivery zones. Delivery times are estimates
            and may vary. If you are unavailable at the time of delivery, the package will be left
            at the specified delivery location.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-warm-900">5. Refunds & Credits</h2>
          <p className="mt-2">
            If you experience an issue with your delivery (missing items, quality concerns), please
            submit a support ticket within 48 hours. We will issue account credits for verified issues.
            Cash refunds are available for cancelled subscriptions with unused credits.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-warm-900">6. Referral Program</h2>
          <p className="mt-2">
            Referral credits are issued when the referred customer completes their first paid order.
            Credits cannot be exchanged for cash and expire 12 months after issuance. Self-referrals
            are not permitted.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-warm-900">7. Allergens</h2>
          <p className="mt-2">
            While we clearly label allergens on all products, our kitchen handles common allergens
            including gluten, dairy, eggs, and nuts. Cross-contamination may occur. If you have
            severe allergies, please contact us before ordering.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-warm-900">8. Contact</h2>
          <p className="mt-2">
            Questions about these terms? Email us at support@realempanada.ca.
          </p>
        </section>
      </div>
    </div>
  );
}
