/**
 * LeadMagnetSection — Email capture for free Flavor Guide
 * From the original zip: lead magnet between Success and Final CTA
 * Design: Gold band background, email input
 */

import { useState } from "react";
import { Mail, ArrowRight, CheckCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function LeadMagnetSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const subscribe = trpc.email.subscribe.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      setEmail("");
      toast.success("You're in! Check your inbox for the Flavor Guide.");
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || "Something went wrong. Please try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    subscribe.mutate({ email: email.trim() });
  };

  return (
    <section className="gold-band py-16 lg:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

        <div className="w-14 h-14 rounded-full bg-[oklch(0.18_0.04_50)/15] flex items-center justify-center mx-auto mb-6">
          <Mail className="h-7 w-7 text-[oklch(0.18_0.04_50)]" />
        </div>

        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[oklch(0.18_0.04_50)] mb-4">
          Get our free Flavor Guide
        </h2>
        <p className="font-body text-base text-[oklch(0.28_0.04_50)] mb-8 leading-relaxed max-w-xl mx-auto">
          Not sure where to start? Download our free guide to all 16 flavours — with tasting notes,
          heat levels, and pairing suggestions. Plus get exclusive subscriber offers.
        </p>

        {submitted ? (
          <div className="flex items-center justify-center gap-3 bg-[oklch(0.18_0.04_50)/10] rounded-xl px-8 py-5">
            <CheckCircle className="h-6 w-6 text-[oklch(0.18_0.04_50)]" />
            <p className="font-label font-700 text-[oklch(0.18_0.04_50)] uppercase tracking-wide">
              You're on the list — check your inbox!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="flex-1 px-5 py-3.5 rounded-lg border-2 border-[oklch(0.18_0.04_50)/30] bg-[oklch(1_0.008_80)] font-body text-sm text-[oklch(0.22_0.04_50)] placeholder:text-[oklch(0.55_0.04_60)] focus:outline-none focus:border-[oklch(0.18_0.04_50)] transition-colors"
            />
            <button
              type="submit"
              disabled={subscribe.isPending}
              className="inline-flex items-center justify-center gap-2 bg-[oklch(0.22_0.04_50)] text-[oklch(0.985_0.012_80)] font-label font-700 text-sm uppercase tracking-wide px-6 py-3.5 rounded-lg hover:bg-[oklch(0.18_0.04_50)] transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {subscribe.isPending ? "Sending…" : "Send My Guide"}
              {!subscribe.isPending && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        )}

        <p className="font-body text-xs text-[oklch(0.35_0.04_50)] mt-4">
          No spam. Unsubscribe anytime. We respect your inbox.
        </p>

      </div>
    </section>
  );
}
