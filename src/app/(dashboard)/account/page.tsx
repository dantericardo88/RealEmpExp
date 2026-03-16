import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { User, MapPin, Shield } from "lucide-react";
import { AccountProfileForm } from "@/components/account/profile-form";
import { AccountAddressForm } from "@/components/account/address-form";
import { SubscriptionActions } from "@/components/account/subscription-actions";

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: preferences } = await supabase
    .from("user_preferences")
    .select("*")
    .eq("user_id", user.id)
    .single();

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .in("status", ["active", "paused"])
    .maybeSingle();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-warm-900">Your Account</h1>
        <p className="mt-1 text-sm text-warm-500">Keep your details up to date so every delivery lands exactly right</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" /> Profile</CardTitle>
          <CardDescription>So we know who&apos;s enjoying those empanadas</CardDescription>
        </CardHeader>
        <CardContent>
          <AccountProfileForm
            fullName={profile?.full_name ?? ""}
            email={profile?.email ?? ""}
            phone={profile?.phone ?? ""}
            timezone={profile?.timezone ?? "America/Toronto"}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5" /> Delivery Address</CardTitle>
        </CardHeader>
        <CardContent>
          <AccountAddressForm
            addressLine1={preferences?.default_address_line1 ?? ""}
            addressLine2={preferences?.default_address_line2 ?? ""}
            city={preferences?.default_city ?? ""}
            province={preferences?.default_province ?? ""}
            postalCode={preferences?.default_postal_code ?? ""}
          />
        </CardContent>
      </Card>

      {subscription && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5" /> Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-warm-500">Status</span>
                <Badge variant={subscription.status === "active" ? "success" : "warning"}>{subscription.status}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-warm-500">Plan</span>
                <span className="font-medium">{subscription.plan_size} empanadas / {subscription.cadence}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-warm-500">Delivery Day</span>
                <span className="font-medium capitalize">{subscription.delivery_day}</span>
              </div>
              {subscription.next_delivery_at && (
                <div className="flex justify-between">
                  <span className="text-warm-500">Next Delivery</span>
                  <span className="font-medium">{formatDate(subscription.next_delivery_at)}</span>
                </div>
              )}
              <SubscriptionActions subscriptionId={subscription.id} status={subscription.status} />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
