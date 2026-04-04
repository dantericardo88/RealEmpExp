"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { bootstrapProfile } from "@/app/actions/auth";
import { Shield, Truck, Clock } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        // Ensure profile exists + auto-confirm email
        await bootstrapProfile(data.user.id, email, fullName);

        // Sign in immediately (email is now confirmed server-side)
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          setError(signInError.message);
          setLoading(false);
          return;
        }
      }

      router.push("/plan");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div>
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500 text-warm-50 text-xl font-bold lg:hidden">
            R
          </div>
          <CardTitle className="text-2xl">
            Your empanadas are waiting
          </CardTitle>
          <CardDescription>
            Create your account and build your first box in minutes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-warm-700">
                Full Name
              </label>
              <Input
                type="text"
                placeholder="Jane Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-warm-700">Email</label>
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-warm-700">
                Password
              </label>
              <Input
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating account..." : "Start Your Subscription"}
            </Button>
          </form>

          {/* Value reinforcement below form */}
          <div className="mt-6 grid grid-cols-3 gap-2 border-t border-warm-100 pt-5">
            <div className="text-center">
              <Truck className="mx-auto h-4 w-4 text-brand-500" />
              <p className="mt-1 text-[11px] text-warm-500">Free delivery</p>
            </div>
            <div className="text-center">
              <Clock className="mx-auto h-4 w-4 text-brand-500" />
              <p className="mt-1 text-[11px] text-warm-500">Cancel anytime</p>
            </div>
            <div className="text-center">
              <Shield className="mx-auto h-4 w-4 text-brand-500" />
              <p className="mt-1 text-[11px] text-warm-500">Allergen safe</p>
            </div>
          </div>

          <p className="mt-5 text-center text-sm text-warm-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-brand-500 hover:text-brand-400"
            >
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
