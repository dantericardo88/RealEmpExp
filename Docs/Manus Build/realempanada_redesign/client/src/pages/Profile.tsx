import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { User, MapPin, Bell, ChevronLeft } from "lucide-react";

export default function Profile() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();

  const { data: profile } = trpc.profile.get.useQuery(undefined, { enabled: isAuthenticated });

  const [form, setForm] = useState({
    name: "",
    phone: "",
    deliveryStreet: "",
    deliveryCity: "",
    deliveryPostalCode: "",
    deliveryInstructions: "",
    preferredDeliveryDay: "friday" as string,
    emailNotifications: true,
    smsNotifications: false,
  });

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name ?? "",
        phone: (profile as any).phone ?? "",
        deliveryStreet: (profile as any).deliveryStreet ?? "",
        deliveryCity: (profile as any).deliveryCity ?? "",
        deliveryPostalCode: (profile as any).deliveryPostalCode ?? "",
        deliveryInstructions: (profile as any).deliveryInstructions ?? "",
        preferredDeliveryDay: (profile as any).preferredDeliveryDay ?? "friday",
        emailNotifications: (profile as any).emailNotifications ?? true,
        smsNotifications: (profile as any).smsNotifications ?? false,
      });
    }
  }, [profile]);

  const updateMutation = trpc.profile.update.useMutation({
    onSuccess: () => {
      toast.success("Profile updated!");
      utils.profile.get.invalidate();
    },
    onError: () => toast.error("Failed to update profile"),
  });

  if (loading) return <div className="min-h-screen bg-[#FEFAF4] flex items-center justify-center">
    <div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full" />
  </div>;

  if (!isAuthenticated) return <div className="min-h-screen bg-[#FEFAF4] flex flex-col items-center justify-center gap-4">
    <h2 className="font-playfair text-2xl font-bold text-[#1C1008]">Sign in to view your profile</h2>
    <Button className="bg-[#C8860A] text-white" onClick={() => window.location.href = getLoginUrl()}>Sign In</Button>
  </div>;

  return (
    <div className="min-h-screen bg-[#FEFAF4]">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-10">
        <button onClick={() => navigate("/dashboard")} className="text-[#8B6914] hover:text-[#1C1008] flex items-center gap-1 text-sm mb-4">
          <ChevronLeft className="w-4 h-4" /> Dashboard
        </button>
        <h1 className="font-playfair text-3xl font-bold text-[#1C1008] mb-8">My Profile</h1>

        <div className="space-y-6">
          {/* Personal Info */}
          <Card className="border-amber-200">
            <CardHeader>
              <CardTitle className="font-playfair text-lg text-[#1C1008] flex items-center gap-2">
                <User className="w-5 h-5 text-amber-500" /> Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-[#5C3D1E]">Full Name</Label>
                <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="mt-1 border-amber-200 focus:border-amber-400" placeholder="Your full name" />
              </div>
              <div>
                <Label className="text-[#5C3D1E]">Phone Number</Label>
                <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  className="mt-1 border-amber-200 focus:border-amber-400" placeholder="(416) 555-0000" />
              </div>
            </CardContent>
          </Card>

          {/* Delivery Address */}
          <Card className="border-amber-200">
            <CardHeader>
              <CardTitle className="font-playfair text-lg text-[#1C1008] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-amber-500" /> Delivery Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-[#5C3D1E]">Street Address</Label>
                <Input value={form.deliveryStreet} onChange={e => setForm(f => ({ ...f, deliveryStreet: e.target.value }))}
                  className="mt-1 border-amber-200" placeholder="123 Main St" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-[#5C3D1E]">City</Label>
                  <Input value={form.deliveryCity} onChange={e => setForm(f => ({ ...f, deliveryCity: e.target.value }))}
                    className="mt-1 border-amber-200" placeholder="Toronto" />
                </div>
                <div>
                  <Label className="text-[#5C3D1E]">Postal Code</Label>
                  <Input value={form.deliveryPostalCode} onChange={e => setForm(f => ({ ...f, deliveryPostalCode: e.target.value }))}
                    className="mt-1 border-amber-200" placeholder="M1M 1M1" />
                </div>
              </div>
              <div>
                <Label className="text-[#5C3D1E]">Delivery Instructions</Label>
                <Input value={form.deliveryInstructions} onChange={e => setForm(f => ({ ...f, deliveryInstructions: e.target.value }))}
                  className="mt-1 border-amber-200" placeholder="Leave at door, buzz unit 5, etc." />
              </div>
              <div>
                <Label className="text-[#5C3D1E]">Preferred Delivery Day</Label>
                <select
                  value={form.preferredDeliveryDay}
                  onChange={e => setForm(f => ({ ...f, preferredDeliveryDay: e.target.value }))}
                  className="mt-1 w-full border border-amber-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-amber-400"
                >
                  {["monday","tuesday","wednesday","thursday","friday","saturday"].map(d => (
                    <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card className="border-amber-200">
            <CardHeader>
              <CardTitle className="font-playfair text-lg text-[#1C1008] flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-500" /> Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { key: "emailNotifications", label: "Email notifications", desc: "Order confirmations, delivery updates" },
                { key: "smsNotifications", label: "SMS notifications", desc: "Delivery day reminders" },
              ].map(({ key, label, desc }) => (
                <label key={key} className="flex items-center justify-between cursor-pointer">
                  <div>
                    <div className="text-sm font-medium text-[#1C1008]">{label}</div>
                    <div className="text-xs text-[#8B6914]">{desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={(form as any)[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.checked }))}
                    className="w-4 h-4 accent-amber-500"
                  />
                </label>
              ))}
            </CardContent>
          </Card>

          <Button
            className="w-full bg-[#C8860A] hover:bg-[#A06A08] text-white py-3"
            onClick={() => updateMutation.mutate(form as any)}
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
      <Footer />
    </div>
  );
}
