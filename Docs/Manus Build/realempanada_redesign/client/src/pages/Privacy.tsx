/**
 * Privacy Policy — Real Empanada
 */

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="mb-10">
          <span className="section-label block mb-4">Legal</span>
          <h1 className="font-display text-4xl font-bold text-[oklch(0.22_0.04_50)] mb-4">
            Privacy Policy
          </h1>
          <p className="font-body text-sm text-[oklch(0.52_0.04_60)]">
            Last updated: January 1, 2025
          </p>
        </div>

        <div className="prose prose-stone max-w-none font-body text-[oklch(0.35_0.04_55)] leading-relaxed space-y-8">

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">1. Information We Collect</h2>
            <p>
              Real Empanada Corporation ("we," "us," or "our") collects information you provide directly to us when you:
            </p>
            <ul className="list-disc pl-6 space-y-1 mt-3">
              <li>Create an account or subscribe to our service</li>
              <li>Place an order or make a purchase</li>
              <li>Contact us for support or catering inquiries</li>
              <li>Sign up for our newsletter or Flavor Guide</li>
            </ul>
            <p className="mt-3">
              This information may include your name, email address, phone number, delivery address, and payment information (processed securely through Stripe — we do not store card numbers).
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">2. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul className="list-disc pl-6 space-y-1 mt-3">
              <li>Process and fulfill your orders and subscriptions</li>
              <li>Send you order confirmations and delivery updates</li>
              <li>Respond to your comments, questions, and requests</li>
              <li>Send you marketing communications (with your consent)</li>
              <li>Monitor and analyze trends and usage to improve our service</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">3. Information Sharing</h2>
            <p>
              We do not sell, trade, or rent your personal information to third parties. We may share your information with:
            </p>
            <ul className="list-disc pl-6 space-y-1 mt-3">
              <li>Service providers who assist us in operating our website and business (e.g., Stripe for payments, delivery partners)</li>
              <li>Law enforcement or regulatory authorities when required by law</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">4. Data Retention</h2>
            <p>
              We retain your personal information for as long as necessary to fulfill the purposes outlined in this policy, unless a longer retention period is required by law. You may request deletion of your account and associated data at any time by contacting us.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">5. Cookies</h2>
            <p>
              We use cookies and similar tracking technologies to track activity on our website and hold certain information. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">6. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6 space-y-1 mt-3">
              <li>Access the personal information we hold about you</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Opt out of marketing communications at any time</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">7. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us at:
            </p>
            <div className="mt-3 bg-[oklch(0.96_0.02_80)] rounded-xl p-5 border border-[oklch(0.88_0.02_75)]">
              <p className="font-label font-700 text-[oklch(0.22_0.04_50)]">Real Empanada Corporation</p>
              <p className="text-sm mt-1">4190 Steeles Ave W, Unit B9, Woodbridge, ON L4L 3S8</p>
              <p className="text-sm mt-1">
                <a href="mailto:richard.porras@realempanada.com" className="text-[oklch(0.65_0.13_72)] hover:underline">
                  richard.porras@realempanada.com
                </a>
              </p>
              <p className="text-sm mt-1">
                <a href="tel:+14165754421" className="text-[oklch(0.65_0.13_72)] hover:underline">
                  (416) 575-4421
                </a>
              </p>
            </div>
          </section>

        </div>
      </main>
      <Footer />
    </div>
  );
}
