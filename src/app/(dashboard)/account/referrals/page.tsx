"use client";

import { useState, useTransition, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Gift, Copy, Check, Users, DollarSign, Share2, Loader2 } from "lucide-react";
import { applyReferralCode } from "@/app/actions/support";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";

export default function ReferralsPage() {
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [stats, setStats] = useState({ referred: 0, earned: 0 });

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch user's referral code
      const { data: code } = await supabase
        .from("referral_codes")
        .select("*")
        .eq("referrer_user_id", user.id)
        .maybeSingle();

      if (code) {
        setReferralCode(code.code);
        setStats({ referred: code.use_count, earned: code.use_count * code.credit_amount_cents });
      }
    }
    load();
  }, []);

  function copyCode() {
    if (!referralCode) return;
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleApplyCode() {
    if (!promoInput.trim()) return;
    setPromoError("");
    setPromoSuccess("");
    startTransition(async () => {
      const result = await applyReferralCode(promoInput.trim());
      if ("error" in result && result.error) {
        setPromoError(result.error);
      } else if ("creditAmount" in result) {
        setPromoSuccess(`Credit of ${formatCurrency(result.creditAmount!)} applied to your account!`);
        setPromoInput("");
      }
    });
  }

  const referralLink = referralCode ? `https://realempanada.ca/signup?ref=${referralCode}` : "";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-warm-900">Share the Love</h1>
        <p className="mt-1 text-sm text-warm-500">Know someone who&apos;d love Real Empanada? Share your code — you both win.</p>
      </div>

      {/* How it works */}
      <Card className="bg-gradient-to-r from-brand-500/10 to-brand-500/15 border-brand-700">
        <CardContent className="p-8">
          <div className="text-center">
            <Gift className="mx-auto h-12 w-12 text-brand-500" />
            <h2 className="mt-4 text-xl font-bold text-warm-900">Give $10, Get $10</h2>
            <p className="mt-2 text-sm text-warm-600 max-w-md mx-auto">
              When a friend signs up with your referral code and completes their first order,
              you both receive $10 in credit toward your next delivery.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { step: 1, title: "Share your code", desc: "Send it to friends & family" },
              { step: 2, title: "They sign up", desc: "And complete their first order" },
              { step: 3, title: "You both earn", desc: "$10 credit each!" },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/20 text-brand-400 font-bold">{s.step}</div>
                <p className="mt-2 text-sm font-medium text-warm-900">{s.title}</p>
                <p className="text-xs text-warm-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Referral code */}
      {referralCode ? (
        <Card>
          <CardHeader><CardTitle>Your Referral Code</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input value={referralCode} readOnly className="font-mono text-lg font-bold" />
              <Button onClick={copyCode} variant="outline">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy"}
              </Button>
            </div>
            <div className="flex gap-2">
              <Input value={referralLink} readOnly className="text-sm" />
              <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(referralLink); }}>
                <Share2 className="h-4 w-4" /> Share
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-sm text-warm-400">Your referral code will be generated after your first order.</p>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/15 text-green-400"><Users className="h-5 w-5" /></div>
            <div><p className="text-sm text-warm-500">Friends Referred</p><p className="text-xl font-bold text-warm-900">{stats.referred}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/15 text-brand-500"><DollarSign className="h-5 w-5" /></div>
            <div><p className="text-sm text-warm-500">Credits Earned</p><p className="text-xl font-bold text-warm-900">{formatCurrency(stats.earned)}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400"><Gift className="h-5 w-5" /></div>
            <div><p className="text-sm text-warm-500">Code</p><p className="text-xl font-bold text-warm-900">{referralCode || "—"}</p></div>
          </CardContent>
        </Card>
      </div>

      {/* Apply promo */}
      <Card>
        <CardHeader>
          <CardTitle>Have a Promo Code?</CardTitle>
          <CardDescription>Enter a referral or promotion code to apply credit</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {promoError && <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{promoError}</div>}
          {promoSuccess && <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{promoSuccess}</div>}
          <div className="flex gap-2">
            <Input placeholder="Enter code" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} />
            <Button onClick={handleApplyCode} disabled={isPending || !promoInput.trim()}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Apply
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
