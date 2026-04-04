import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Gift, Percent, Tag, Truck } from "lucide-react";
import { AddPromoButton } from "@/components/admin/promo-actions";

export default async function PromotionsPage() {
  const supabase = await createClient();

  const { data: promotions } = await supabase
    .from("promotions")
    .select("*")
    .order("created_at", { ascending: false });

  const { data: referralCodes } = await supabase
    .from("referral_codes")
    .select("*, profiles:referrer_user_id(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(20);

  const discountIcon = (type: string) => {
    switch (type) {
      case "percentage": return <Percent className="h-4 w-4" />;
      case "free_delivery": return <Truck className="h-4 w-4" />;
      default: return <Tag className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">Promotions & Referrals</h1>
          <p className="mt-1 text-sm text-warm-500">Manage promo codes and referral programs</p>
        </div>
        <AddPromoButton />
      </div>

      {/* Promotions */}
      <Card>
        <CardContent className="p-0">
          <div className="p-4 border-b border-warm-100">
            <h2 className="font-semibold text-warm-900">Promotion Codes</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-warm-100 bg-warm-200">
                  <th className="p-4 text-left font-medium text-warm-500">Code</th>
                  <th className="p-4 text-left font-medium text-warm-500">Name</th>
                  <th className="p-4 text-left font-medium text-warm-500">Type</th>
                  <th className="p-4 text-left font-medium text-warm-500">Value</th>
                  <th className="p-4 text-left font-medium text-warm-500">Uses</th>
                  <th className="p-4 text-left font-medium text-warm-500">Status</th>
                  <th className="p-4 text-left font-medium text-warm-500">Expires</th>
                </tr>
              </thead>
              <tbody>
                {!promotions?.length ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-warm-400">
                      No promotions created yet
                    </td>
                  </tr>
                ) : (
                  promotions.map((promo) => (
                    <tr key={promo.id} className="border-b border-warm-200 hover:bg-warm-200">
                      <td className="p-4 font-mono font-bold">{promo.code}</td>
                      <td className="p-4">{promo.name}</td>
                      <td className="p-4">
                        <span className="flex items-center gap-1">
                          {discountIcon(promo.discount_type)}
                          {promo.discount_type.replace("_", " ")}
                        </span>
                      </td>
                      <td className="p-4 font-medium">
                        {promo.discount_type === "percentage"
                          ? `${promo.discount_value}%`
                          : `$${(Number(promo.discount_value) / 100).toFixed(2)}`}
                      </td>
                      <td className="p-4">{promo.use_count}{promo.max_uses ? ` / ${promo.max_uses}` : ""}</td>
                      <td className="p-4">
                        <Badge variant={promo.is_active ? "success" : "secondary"}>
                          {promo.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="p-4 text-warm-500">
                        {promo.expires_at ? formatDate(promo.expires_at) : "Never"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Referral codes */}
      <Card>
        <CardContent className="p-0">
          <div className="p-4 border-b border-warm-100">
            <h2 className="font-semibold text-warm-900">Referral Codes</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-warm-100 bg-warm-200">
                  <th className="p-4 text-left font-medium text-warm-500">Code</th>
                  <th className="p-4 text-left font-medium text-warm-500">Referrer</th>
                  <th className="p-4 text-left font-medium text-warm-500">Credit</th>
                  <th className="p-4 text-left font-medium text-warm-500">Uses</th>
                  <th className="p-4 text-left font-medium text-warm-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {!referralCodes?.length ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-warm-400">
                      <Gift className="mx-auto h-8 w-8 text-warm-300" />
                      <p className="mt-2">No referral codes yet</p>
                    </td>
                  </tr>
                ) : (
                  referralCodes.map((code) => {
                    const referrer = (code as unknown as { profiles: { full_name: string; email: string } }).profiles;
                    return (
                      <tr key={code.id} className="border-b border-warm-200">
                        <td className="p-4 font-mono font-bold">{code.code}</td>
                        <td className="p-4">{referrer?.full_name ?? referrer?.email ?? "Unknown"}</td>
                        <td className="p-4">${(code.credit_amount_cents / 100).toFixed(2)}</td>
                        <td className="p-4">{code.use_count}{code.max_uses ? ` / ${code.max_uses}` : ""}</td>
                        <td className="p-4">
                          <Badge variant={code.is_active ? "success" : "secondary"}>
                            {code.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
