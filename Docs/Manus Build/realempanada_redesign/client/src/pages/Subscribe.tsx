import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Check, Crown, Star, Zap, ChevronRight } from "lucide-react";

const PLANS = [
  {
    size: 6,
    name: "Starter Box",
    price: 27,
    pricePerEmpanada: 4.50,
    icon: Zap,
    color: "amber",
    badge: null,
    description: "Perfect for individuals or couples exploring our flavours",
    features: [
      "6 empanadas per week",
      "Choose your own flavours",
      "Free delivery",
      "Skip or pause anytime",
      "Access to new flavours first",
    ],
  },
  {
    size: 10,
    name: "Family Box",
    price: 42.50,
    pricePerEmpanada: 4.25,
    icon: Star,
    color: "featured",
    badge: "Most Popular",
    description: "The perfect weekly meal solution for families",
    features: [
      "10 empanadas per week",
      "Choose your own flavours",
      "Free delivery",
      "Skip or pause anytime",
      "Priority customer support",
      "Monthly bonus flavour",
    ],
  },
  {
    size: 15,
    name: "Feast Box",
    price: 60,
    pricePerEmpanada: 4.00,
    icon: Crown,
    color: "gold",
    badge: "Best Value",
    description: "For the true empanada lover or small gatherings",
    features: [
      "15 empanadas per week",
      "Choose your own flavours",
      "Free delivery",
      "Skip or pause anytime",
      "VIP customer support",
      "Monthly bonus flavour",
      "Exclusive seasonal specials",
    ],
  },
];

const DELIVERY_DAYS = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
];

export default function Subscribe() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<string>("");
  const [step, setStep] = useState<1 | 2>(1);

  const createSubscription = trpc.subscriptions.create.useMutation({
    onSuccess: () => {
      toast.success("Welcome to Real Empanada! Your subscription is active.");
      navigate("/dashboard");
    },
    onError: (err) => {
      if (err.message.includes("already have an active subscription")) {
        toast.error("You already have an active subscription. Visit your dashboard to manage it.");
        navigate("/dashboard");
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    },
  });

  const handlePlanSelect = (size: number) => {
    setSelectedPlan(size);
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubscribe = () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }
    if (!selectedPlan || !selectedDay) {
      toast.error("Please select a delivery day");
      return;
    }
    createSubscription.mutate({
      planSize: selectedPlan,
      deliveryDay: selectedDay as any,
    });
  };

  const selectedPlanDetails = PLANS.find(p => p.size === selectedPlan);

  return (
    <div className="min-h-screen bg-[#FEFAF4]">
      <Navbar />

      {/* Hero */}
      <section className="py-16 text-center bg-gradient-to-b from-[#FFF8EE] to-[#FEFAF4]">
        <div className="max-w-3xl mx-auto px-4">
          <Badge className="mb-4 bg-amber-100 text-amber-800 border-amber-200">Weekly Subscription</Badge>
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-[#1C1008] mb-4">
            Fresh Empanadas, Every Week
          </h1>
          <p className="text-lg text-[#5C3D1E] max-w-xl mx-auto">
            Choose your plan, pick your flavours, and we'll deliver handcrafted empanadas straight to your door. 
            Pause or cancel anytime — no commitment required.
          </p>
        </div>
      </section>

      {step === 1 ? (
        /* STEP 1: Choose Plan */
        <section className="py-12 px-4 max-w-6xl mx-auto">
          <h2 className="font-playfair text-3xl font-bold text-center text-[#1C1008] mb-10">Choose Your Plan</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              return (
                <div
                  key={plan.size}
                  className={`relative rounded-2xl border-2 overflow-hidden transition-all duration-200 cursor-pointer hover:shadow-xl hover:-translate-y-1 bg-white ${
                    plan.badge === "Most Popular" ? "border-amber-400 shadow-lg" : "border-amber-100"
                  }`}
                  onClick={() => handlePlanSelect(plan.size)}
                >
                  {plan.badge && (
                    <div className="absolute top-0 left-0 right-0 py-1.5 text-center text-white text-sm font-semibold bg-[#C8860A]">
                      {plan.badge}
                    </div>
                  )}
                  <div className={`p-8 ${plan.badge ? "pt-12" : ""}`}>
                    <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-amber-600" />
                    </div>
                    <h3 className="font-playfair text-2xl font-bold text-[#1C1008] mb-1">{plan.name}</h3>
                    <p className="text-sm text-[#8B6914] mb-4">{plan.description}</p>
                    <div className="mb-6">
                      <span className="text-4xl font-bold text-[#1C1008]">${plan.price}</span>
                      <span className="text-[#8B6914]">/week</span>
                      <div className="text-sm text-[#8B6914] mt-1">${plan.pricePerEmpanada.toFixed(2)} per empanada</div>
                    </div>
                    <ul className="space-y-2 mb-8">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-2 text-sm text-[#5C3D1E]">
                          <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <Button
                      className={`w-full text-white border-0 ${
                        plan.badge === "Most Popular"
                          ? "bg-[#C8860A] hover:bg-[#A06A08]"
                          : "bg-[#5C3D1E] hover:bg-[#3D2510]"
                      }`}
                    >
                      Choose {plan.name} <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bulk / Wholesale CTA */}
          <div className="mt-12 p-8 bg-[#1C1008] rounded-2xl text-center text-white">
            <h3 className="font-playfair text-2xl font-bold mb-2">Need 100+ Empanadas?</h3>
            <p className="text-amber-200 mb-4">Wholesale pricing available at just $2.25 per empanada for orders of 100+. Perfect for corporate catering, events, and food service.</p>
            <Button variant="outline" className="border-amber-400 text-amber-400 hover:bg-amber-400 hover:text-[#1C1008]" onClick={() => navigate("/catering")}>
              Inquire About Wholesale
            </Button>
          </div>
        </section>
      ) : (
        /* STEP 2: Choose Delivery Day */
        <section className="py-12 px-4 max-w-2xl mx-auto">
          <button onClick={() => setStep(1)} className="text-[#8B6914] hover:text-[#1C1008] mb-6 flex items-center gap-1 text-sm">
            ← Back to plans
          </button>
          <div className="bg-white rounded-2xl border border-amber-200 p-8 shadow-sm">
            <div className="flex items-center gap-4 mb-6 p-4 bg-amber-50 rounded-xl">
              {selectedPlanDetails && (
                <>
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${selectedPlanDetails.color} flex items-center justify-center`}>
                    <selectedPlanDetails.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-[#1C1008]">{selectedPlanDetails.name}</div>
                    <div className="text-sm text-[#8B6914]">{selectedPlanDetails.size} empanadas/week · ${selectedPlanDetails.price}/week</div>
                  </div>
                </>
              )}
            </div>

            <h2 className="font-playfair text-2xl font-bold text-[#1C1008] mb-2">Choose Your Delivery Day</h2>
            <p className="text-[#8B6914] mb-6">Select your preferred weekly delivery day. You can change this anytime from your dashboard.</p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
              {DELIVERY_DAYS.map((day) => (
                <button
                  key={day.value}
                  onClick={() => setSelectedDay(day.value)}
                  className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                    selectedDay === day.value
                      ? "border-amber-500 bg-amber-50 text-amber-800"
                      : "border-gray-200 text-gray-600 hover:border-amber-300"
                  }`}
                >
                  {day.label}
                </button>
              ))}
            </div>

            {!isAuthenticated && (
              <div className="mb-4 p-4 bg-blue-50 rounded-xl text-sm text-blue-700">
                You'll need to sign in to complete your subscription.
              </div>
            )}

            <Button
              className="w-full bg-[#C8860A] hover:bg-[#A06A08] text-white py-3 text-base"
              disabled={!selectedDay || createSubscription.isPending}
              onClick={handleSubscribe}
            >
              {createSubscription.isPending ? "Setting up your subscription..." : "Start My Subscription"}
            </Button>

            <p className="text-center text-xs text-gray-500 mt-3">
              Cancel or pause anytime. No long-term commitment.
            </p>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
