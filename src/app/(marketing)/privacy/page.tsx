import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Real Empanada",
  description: "Privacy policy for Real Empanada — how we collect, use, and protect your data.",
  alternates: { canonical: "https://realempanada.com/privacy" },
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold text-warm-900">Privacy Policy</h1>
      <p className="mt-2 text-sm text-warm-500">Last updated: March 2026</p>

      <div className="mt-8 space-y-6 text-warm-600 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-warm-900">1. Information We Collect</h2>
          <p className="mt-2">
            We collect information you provide when creating an account (name, email, delivery address),
            payment information processed securely through Stripe, and usage data to improve our service.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-warm-900">2. How We Use Your Information</h2>
          <p className="mt-2">
            Your information is used to process orders, manage deliveries, communicate about your
            subscription, and improve our products and services. We never sell your personal data.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-warm-900">3. Data Security</h2>
          <p className="mt-2">
            We use industry-standard encryption and security measures to protect your data. Payment
            information is processed by Stripe and never stored on our servers.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-warm-900">4. Cookies</h2>
          <p className="mt-2">
            We use essential cookies for authentication and session management. We do not use
            third-party tracking cookies without your consent.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-warm-900">5. Your Rights</h2>
          <p className="mt-2">
            You may request access to, correction of, or deletion of your personal data at any time
            by contacting us at privacy@realempanada.ca. Canadian residents have additional rights
            under PIPEDA.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-warm-900">6. Contact</h2>
          <p className="mt-2">
            For privacy-related inquiries, email us at privacy@realempanada.ca.
          </p>
        </section>
      </div>
    </div>
  );
}
