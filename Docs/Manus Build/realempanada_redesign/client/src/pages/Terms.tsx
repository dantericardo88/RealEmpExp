/**
 * Terms of Service — Real Empanada
 */

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function Terms() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="mb-10">
          <span className="section-label block mb-4">Legal</span>
          <h1 className="font-display text-4xl font-bold text-[oklch(0.22_0.04_50)] mb-4">
            Terms of Service
          </h1>
          <p className="font-body text-sm text-[oklch(0.52_0.04_60)]">
            Last updated: January 1, 2025
          </p>
        </div>

        <div className="font-body text-[oklch(0.35_0.04_55)] leading-relaxed space-y-8">

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">1. Acceptance of Terms</h2>
            <p>
              By accessing or using the Real Empanada website and services, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">2. Subscriptions</h2>
            <p>
              Real Empanada offers weekly subscription boxes. By subscribing, you authorize us to charge your payment method on a recurring weekly or monthly basis. You may cancel, pause, or skip deliveries at any time through your account dashboard. Cancellations must be made at least 48 hours before your next scheduled delivery to avoid being charged for that delivery.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">3. Orders and Payments</h2>
            <p>
              All prices are in Canadian dollars and include applicable taxes. We reserve the right to modify prices at any time. Payment is processed securely through Stripe. We do not store your credit card information.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">4. Delivery and Pickup</h2>
            <p>
              Delivery availability and scheduling is subject to our current service area and capacity. We will make reasonable efforts to fulfill orders on time, but we are not liable for delays caused by circumstances beyond our control. Pickup orders must be collected during our business hours.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">5. Food Safety and Allergens</h2>
            <p>
              While our empanadas are made with gluten-free masa and halal-certified ingredients, our kitchen handles various ingredients. Customers with severe allergies should contact us directly before ordering. We are not liable for allergic reactions resulting from undisclosed allergies.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">6. Refunds and Returns</h2>
            <p>
              Due to the perishable nature of our products, we do not accept returns. If you are unsatisfied with your order, please contact us within 24 hours of delivery and we will work to make it right. Refunds are issued at our discretion.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">7. Intellectual Property</h2>
            <p>
              All content on this website, including text, images, logos, and recipes, is the property of Real Empanada Corporation and is protected by applicable copyright and trademark laws. You may not reproduce, distribute, or use our content without express written permission.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">8. Limitation of Liability</h2>
            <p>
              Real Empanada Corporation shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of our services. Our total liability shall not exceed the amount paid by you for the specific order giving rise to the claim.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">9. Governing Law</h2>
            <p>
              These Terms of Service are governed by the laws of the Province of Ontario and the federal laws of Canada applicable therein. Any disputes shall be resolved in the courts of Ontario.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold text-[oklch(0.22_0.04_50)] mb-3">10. Contact</h2>
            <div className="bg-[oklch(0.96_0.02_80)] rounded-xl p-5 border border-[oklch(0.88_0.02_75)]">
              <p className="font-label font-700 text-[oklch(0.22_0.04_50)]">Real Empanada Corporation</p>
              <p className="text-sm mt-1">4190 Steeles Ave W, Unit B9, Woodbridge, ON L4L 3S8</p>
              <p className="text-sm mt-1">
                <a href="mailto:richard.porras@realempanada.com" className="text-[oklch(0.65_0.13_72)] hover:underline">
                  richard.porras@realempanada.com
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
