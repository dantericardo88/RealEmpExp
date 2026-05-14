import { useState } from "react";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  CheckCircle2, Users, Building2, Heart, GraduationCap,
  PartyPopper, Utensils, Star, Phone, Mail, Calendar,
  MapPin, ChevronRight, Award, Clock, Sparkles, Music
} from "lucide-react";

// ─── Authentic Real Empanada photos from Instagram ─────────────────────────────
const PHOTOS = {
  hero: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_hand_0f2f0d26.jpg",
  team: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_spread_d8e6c65f.jpg",
  spread: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_salsa_5c0f7e3a.jpg",
  packaging: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_plated_cebcdadd.jpg",
  salsa: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_wide_45dcac58.jpg",
};

// ─── Data ────────────────────────────────────────────────────────────────────
const EVENT_TYPES = [
  { value: "corporate", label: "Corporate Events", icon: Building2, desc: "Team lunches, client meetings, company celebrations" },
  { value: "wedding", label: "Weddings", icon: Heart, desc: "Cocktail hours, receptions, rehearsal dinners" },
  { value: "birthday", label: "Birthday Parties", icon: PartyPopper, desc: "Milestone celebrations, backyard parties, venues" },
  { value: "graduation", label: "Graduations", icon: GraduationCap, desc: "School events, university convocations, parties" },
  { value: "festival", label: "Festivals & Markets", icon: Music, desc: "Food festivals, farmers markets, community fairs" },
  { value: "community", label: "Community Events", icon: Users, desc: "Fundraisers, school events, neighbourhood gatherings" },
  { value: "other", label: "Other", icon: Utensils, desc: "Any occasion — just ask!" },
];

const PACKAGES = [
  {
    id: "starter",
    name: "Starter",
    range: "50–100 empanadas",
    price: "$2.75",
    unit: "per empanada",
    minOrder: "Min. 50 units",
    notice: "48h notice",
    highlight: false,
    badge: null,
    features: [
      "Choice of 3 flavours",
      "Mama's house salsa included",
      "Serving trays provided",
      "Gluten-free options available",
      "Halal certified",
    ],
  },
  {
    id: "royal",
    name: "Royal",
    range: "100–300 empanadas",
    price: "$2.50",
    unit: "per empanada",
    minOrder: "Min. 100 units",
    notice: "72h notice",
    highlight: true,
    badge: "Most Popular",
    features: [
      "Choice of 6 flavours",
      "3 house salsas included",
      "Serving staff available",
      "Custom menu card",
      "Gluten-free & halal options",
      "Paletas (popsicles) add-on",
    ],
  },
  {
    id: "grand_feast",
    name: "Grand Feast",
    range: "300+ empanadas",
    price: "$2.25",
    unit: "per empanada",
    minOrder: "Min. 300 units",
    notice: "5 days notice",
    highlight: false,
    badge: "Best Value",
    features: [
      "Full flavour selection (16+)",
      "All salsas + paletas included",
      "Dedicated event coordinator",
      "Setup & breakdown included",
      "Custom branding available",
      "Sysco Canada wholesale pricing",
    ],
  },
];

const TESTIMONIALS = [
  {
    quote: "Real Empanada catered our company holiday party and it was the highlight of the evening. 200 employees — everyone was raving about the empanadas.",
    name: "Sarah M.",
    role: "HR Manager",
    company: "Vaughan Tech Co.",
    stars: 5,
  },
  {
    quote: "We chose Real Empanada for our wedding cocktail hour. 150 guests, every single empanada was gone in 20 minutes. Absolutely perfect.",
    name: "Carlos & Ana",
    role: "Wedding",
    company: "Toronto",
    stars: 5,
  },
  {
    quote: "Our school fundraiser sold out in 2 hours. The kids loved them, the parents loved them, and we raised more than ever. We're booking again.",
    name: "Principal Johnson",
    role: "Principal",
    company: "Woodbridge Academy",
    stars: 5,
  },
];

const TRUST_SIGNALS = [
  { icon: Award, label: "Sysco Canada Partner", desc: "Trusted food service supplier" },
  { icon: CheckCircle2, label: "Halal Certified", desc: "Certified for all dietary needs" },
  { icon: Sparkles, label: "Gluten-Free Options", desc: "Safe for celiac & gluten-sensitive" },
  { icon: Clock, label: "Fresh Daily", desc: "Never frozen, made morning-of" },
];

const BUDGET_OPTIONS = [
  { value: "under_500", label: "Under $500" },
  { value: "500_1000", label: "$500 – $1,000" },
  { value: "1000_2500", label: "$1,000 – $2,500" },
  { value: "2500_5000", label: "$2,500 – $5,000" },
  { value: "over_5000", label: "$5,000+" },
];

// ─── Component ───────────────────────────────────────────────────────────────
export default function Catering() {
  const [submitted, setSubmitted] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState("");
  const [selectedPackage, setSelectedPackage] = useState("");
  const [form, setForm] = useState({
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    companyName: "",
    guestCount: "",
    eventDate: "",
    eventVenue: "",
    budget: "",
    flavourPrefs: "",
    dietaryNeeds: "",
    message: "",
  });

  const submitMutation = trpc.catering.submitInquiry.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Catering inquiry sent! We'll be in touch within 24 hours.");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to send inquiry. Please call us directly at (416) 575-4421.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.contactName || !form.contactEmail || !selectedEventType || !form.guestCount) {
      toast.error("Please fill in all required fields");
      return;
    }
    submitMutation.mutate({
      contactName: form.contactName,
      contactEmail: form.contactEmail,
      contactPhone: form.contactPhone || undefined,
      companyName: form.companyName || undefined,
      eventType: selectedEventType as any,
      guestCount: parseInt(form.guestCount, 10),
      eventDate: form.eventDate ? new Date(form.eventDate) : undefined,
      eventVenue: form.eventVenue || undefined,
      budget: (form.budget || undefined) as any,
      flavourPrefs: form.flavourPrefs || undefined,
      dietaryNeeds: form.dietaryNeeds || undefined,
      message: form.message || undefined,
      packageInterest: (selectedPackage || undefined) as any,
    });
  };

  return (
    <div className="min-h-screen bg-[#FDFAF5]">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[70vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={PHOTOS.hero}
            alt="Real Empanada catering spread"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1C1008]/90 via-[#1C1008]/70 to-transparent" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="max-w-2xl">
            <span className="inline-block text-amber-400 text-sm font-semibold tracking-widest uppercase mb-4">
              — Catering & Events
            </span>
            <h1 className="font-playfair text-5xl sm:text-6xl font-bold text-white leading-tight mb-6">
              Bring the Feast<br />
              <span className="text-amber-400">to Your Event.</span>
            </h1>
            <p className="text-lg text-amber-100 mb-8 leading-relaxed max-w-xl">
              From intimate corporate lunches to 500-person festivals — Real Empanada delivers
              perfectly crispy, golden empanadas that make your event unforgettable. Gluten-free.
              Halal certified. Hand-crafted fresh daily.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="#inquiry-form"
                className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 rounded-full font-semibold text-lg transition-colors"
              >
                Get a Quote <ChevronRight className="w-5 h-5" />
              </a>
              <a
                href="tel:+14165754421"
                className="inline-flex items-center justify-center gap-2 border-2 border-white/40 hover:border-amber-400 text-white px-8 py-4 rounded-full font-semibold text-lg transition-colors"
              >
                <Phone className="w-5 h-5" /> (416) 575-4421
              </a>
            </div>
            <div className="flex flex-wrap gap-6 mt-10">
              {[
                { label: "Min. order", value: "50 empanadas" },
                { label: "From", value: "$2.25/pc" },
                { label: "Response", value: "Within 24h" },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <div className="text-2xl font-bold text-amber-400 font-playfair">{s.value}</div>
                  <div className="text-xs text-amber-200 uppercase tracking-wide">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST SIGNALS ────────────────────────────────────────────────── */}
      <section className="bg-[#1C1008] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {TRUST_SIGNALS.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-3 text-white">
                <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="font-semibold text-sm">{label}</div>
                  <div className="text-xs text-amber-200/70">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── EVENT TYPES ──────────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-amber-600 text-sm font-semibold tracking-widest uppercase">We Cater For</span>
          <h2 className="font-playfair text-4xl font-bold text-[#1C1008] mt-2">Every Occasion</h2>
          <p className="text-[#5C3D1E]/70 mt-3 max-w-xl mx-auto">
            Whether it's 50 people or 500, a boardroom or a backyard — we bring the same
            care and quality to every event.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {EVENT_TYPES.map(({ value, label, icon: Icon, desc }) => (
            <button
              key={value}
              onClick={() => {
                setSelectedEventType(value);
                document.getElementById("inquiry-form")?.scrollIntoView({ behavior: "smooth" });
              }}
              className={`group text-left p-5 rounded-2xl border-2 transition-all ${
                selectedEventType === value
                  ? "border-amber-500 bg-amber-50"
                  : "border-amber-100 bg-white hover:border-amber-300 hover:bg-amber-50/50"
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors ${
                selectedEventType === value ? "bg-amber-500" : "bg-amber-100 group-hover:bg-amber-200"
              }`}>
                <Icon className={`w-6 h-6 ${selectedEventType === value ? "text-white" : "text-amber-700"}`} />
              </div>
              <h3 className="font-semibold text-[#1C1008] mb-1 text-sm">{label}</h3>
              <p className="text-xs text-[#5C3D1E]/60 leading-relaxed">{desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* ── PACKAGES ─────────────────────────────────────────────────────── */}
      <section className="py-20 bg-[#F5EDD8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-amber-600 text-sm font-semibold tracking-widest uppercase">Pricing</span>
            <h2 className="font-playfair text-4xl font-bold text-[#1C1008] mt-2">Catering Packages</h2>
            <p className="text-[#5C3D1E]/70 mt-3">
              All packages include Mama's signature salsa. Custom orders welcome — just ask.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                onClick={() => setSelectedPackage(pkg.id)}
                className={`relative rounded-2xl p-6 border-2 transition-all cursor-pointer ${
                  selectedPackage === pkg.id
                    ? "border-amber-500 shadow-xl scale-[1.02]"
                    : pkg.highlight
                    ? "border-amber-400 bg-[#1C1008] text-white shadow-lg"
                    : "border-amber-200 bg-white hover:border-amber-300 hover:shadow-md"
                }`}
              >
                {pkg.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-amber-500 text-white text-xs px-3 py-1">{pkg.badge}</Badge>
                  </div>
                )}
                <div className="mb-4">
                  <h3 className={`font-playfair text-2xl font-bold mb-1 ${pkg.highlight && selectedPackage !== pkg.id ? "text-white" : "text-[#1C1008]"}`}>
                    {pkg.name}
                  </h3>
                  <p className={`text-sm ${pkg.highlight && selectedPackage !== pkg.id ? "text-amber-200" : "text-[#5C3D1E]/70"}`}>
                    {pkg.range}
                  </p>
                </div>
                <div className="mb-6">
                  <span className={`text-4xl font-bold font-playfair ${pkg.highlight && selectedPackage !== pkg.id ? "text-amber-400" : "text-amber-600"}`}>
                    {pkg.price}
                  </span>
                  <span className={`text-sm ml-1 ${pkg.highlight && selectedPackage !== pkg.id ? "text-amber-200" : "text-[#5C3D1E]/60"}`}>
                    {pkg.unit}
                  </span>
                  <div className={`flex gap-3 mt-2 text-xs ${pkg.highlight && selectedPackage !== pkg.id ? "text-amber-300" : "text-[#5C3D1E]/50"}`}>
                    <span>{pkg.minOrder}</span>
                    <span>·</span>
                    <span>{pkg.notice}</span>
                  </div>
                </div>
                <ul className="space-y-2 mb-6">
                  {pkg.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                        pkg.highlight && selectedPackage !== pkg.id ? "text-amber-400" : "text-amber-600"
                      }`} />
                      <span className={pkg.highlight && selectedPackage !== pkg.id ? "text-amber-100" : "text-[#5C3D1E]"}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPackage(pkg.id);
                    document.getElementById("inquiry-form")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`w-full py-3 rounded-full font-semibold text-sm transition-colors ${
                    selectedPackage === pkg.id
                      ? "bg-amber-500 text-white"
                      : pkg.highlight
                      ? "bg-amber-500 hover:bg-amber-600 text-white"
                      : "bg-amber-100 hover:bg-amber-200 text-amber-800"
                  }`}
                >
                  {selectedPackage === pkg.id ? "✓ Selected — Fill Form Below" : "Select This Package"}
                </button>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-[#5C3D1E]/60 mt-6">
            Need something custom? Call us at{" "}
            <a href="tel:+14165754421" className="text-amber-600 font-semibold">(416) 575-4421</a>{" "}
            — we'll build a package around your event.
          </p>
        </div>
      </section>

      {/* ── PHOTO GALLERY ────────────────────────────────────────────────── */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-amber-600 text-sm font-semibold tracking-widest uppercase">In Action</span>
          <h2 className="font-playfair text-4xl font-bold text-[#1C1008] mt-2">
            Real Events. Real Empanadas.
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="col-span-2 relative rounded-2xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
            <img src={PHOTOS.team} alt="Real Empanada team at event" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-4 left-4 text-white">
              <p className="font-semibold">The Real Empanada Team</p>
              <p className="text-sm text-white/70">Ready to bring the feast to you</p>
            </div>
          </div>
          <div className="relative rounded-2xl overflow-hidden" style={{ aspectRatio: "1/1" }}>
            <img src={PHOTOS.spread} alt="Empanada catering spread" className="w-full h-full object-cover" />
          </div>
          <div className="relative rounded-2xl overflow-hidden" style={{ aspectRatio: "1/1" }}>
            <img src={PHOTOS.salsa} alt="Mama's signature salsas" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className="absolute bottom-3 left-3 text-white text-sm font-semibold">Mama's Signature Salsas</div>
          </div>
          <div className="relative rounded-2xl overflow-hidden" style={{ aspectRatio: "1/1" }}>
            <img src={PHOTOS.packaging} alt="Fresh empanada packaging" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className="absolute bottom-3 left-3 text-white text-sm font-semibold">Packed Fresh Daily</div>
          </div>
          <div className="relative rounded-2xl overflow-hidden bg-[#1C1008] flex items-center justify-center p-8" style={{ aspectRatio: "1/1" }}>
            <div className="text-center text-white">
              <div className="text-4xl font-bold font-playfair text-amber-400 mb-2">$2.25</div>
              <div className="text-sm text-amber-200">per empanada</div>
              <div className="text-xs text-amber-300/60 mt-1">for 300+ units</div>
              <div className="mt-4 text-xs text-white/50">Sysco Canada Partner</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────────────── */}
      <section className="py-16 bg-[#1C1008]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-playfair text-3xl font-bold text-white">What Our Clients Say</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-amber-100 italic leading-relaxed mb-4">"{t.quote}"</p>
                <div>
                  <p className="font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-amber-400">{t.role} · {t.company}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── INQUIRY FORM ─────────────────────────────────────────────────── */}
      <section id="inquiry-form" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#FDFAF5]">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-amber-600 text-sm font-semibold tracking-widest uppercase">Get Started</span>
            <h2 className="font-playfair text-4xl font-bold text-[#1C1008] mt-2">
              Request a Catering Quote
            </h2>
            <p className="text-[#5C3D1E]/70 mt-3">
              Fill in the details below and we'll get back to you within 24 hours with a
              custom quote for your event.
            </p>
          </div>

          {submitted ? (
            <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-12 text-center">
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="font-playfair text-2xl font-bold text-green-800 mb-3">Inquiry Received!</h3>
              <p className="text-green-700 mb-2">
                Thank you — we'll be in touch within 24 hours to discuss your event.
              </p>
              <p className="text-sm text-gray-500 mb-6">
                Can't wait? Call us directly at{" "}
                <a href="tel:+14165754421" className="text-amber-600 font-semibold">(416) 575-4421</a>
              </p>
              <button onClick={() => setSubmitted(false)} className="text-sm text-amber-600 underline">
                Submit another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-amber-200 shadow-sm p-8 space-y-8">

              {/* Contact Info */}
              <div>
                <h3 className="font-semibold text-[#1C1008] mb-4 flex items-center gap-2 text-base">
                  <Mail className="w-4 h-4 text-amber-600" /> Contact Information
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-[#5C3D1E] text-sm">Your Name *</Label>
                    <Input
                      value={form.contactName}
                      onChange={e => setForm(f => ({ ...f, contactName: e.target.value }))}
                      className="mt-1 border-amber-200 focus:border-amber-400"
                      placeholder="Jane Smith"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-[#5C3D1E] text-sm">Email Address *</Label>
                    <Input
                      type="email"
                      value={form.contactEmail}
                      onChange={e => setForm(f => ({ ...f, contactEmail: e.target.value }))}
                      className="mt-1 border-amber-200 focus:border-amber-400"
                      placeholder="jane@company.com"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-[#5C3D1E] text-sm">Phone Number</Label>
                    <Input
                      value={form.contactPhone}
                      onChange={e => setForm(f => ({ ...f, contactPhone: e.target.value }))}
                      className="mt-1 border-amber-200 focus:border-amber-400"
                      placeholder="(416) 555-0123"
                    />
                  </div>
                  <div>
                    <Label className="text-[#5C3D1E] text-sm">Company / Organization</Label>
                    <Input
                      value={form.companyName}
                      onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))}
                      className="mt-1 border-amber-200 focus:border-amber-400"
                      placeholder="Acme Corp"
                    />
                  </div>
                </div>
              </div>

              {/* Event Details */}
              <div>
                <h3 className="font-semibold text-[#1C1008] mb-4 flex items-center gap-2 text-base">
                  <Calendar className="w-4 h-4 text-amber-600" /> Event Details
                </h3>
                <div className="mb-4">
                  <Label className="text-[#5C3D1E] text-sm mb-2 block">Event Type *</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {EVENT_TYPES.map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setSelectedEventType(value)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all ${
                          selectedEventType === value
                            ? "border-amber-500 bg-amber-50 text-amber-800 font-medium"
                            : "border-amber-200 text-[#5C3D1E] hover:border-amber-300"
                        }`}
                      >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate text-xs">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-[#5C3D1E] text-sm">Guest Count *</Label>
                    <Input
                      type="number"
                      value={form.guestCount}
                      onChange={e => setForm(f => ({ ...f, guestCount: e.target.value }))}
                      className="mt-1 border-amber-200 focus:border-amber-400"
                      placeholder="e.g. 150"
                      min="10"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-[#5C3D1E] text-sm">Event Date</Label>
                    <Input
                      type="date"
                      value={form.eventDate}
                      onChange={e => setForm(f => ({ ...f, eventDate: e.target.value }))}
                      className="mt-1 border-amber-200 focus:border-amber-400"
                      min={new Date().toISOString().split("T")[0]}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-[#5C3D1E] text-sm flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Venue / Location
                    </Label>
                    <Input
                      value={form.eventVenue}
                      onChange={e => setForm(f => ({ ...f, eventVenue: e.target.value }))}
                      className="mt-1 border-amber-200 focus:border-amber-400"
                      placeholder="e.g. 123 Main St, Toronto, ON or 'Our office'"
                    />
                  </div>
                </div>
              </div>

              {/* Package & Budget */}
              <div>
                <h3 className="font-semibold text-[#1C1008] mb-4 flex items-center gap-2 text-base">
                  <Utensils className="w-4 h-4 text-amber-600" /> Package & Budget
                </h3>
                <div className="mb-4">
                  <Label className="text-[#5C3D1E] text-sm mb-2 block">Package Interest</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[...PACKAGES, { id: "custom", name: "Custom", price: "Let's talk" }].map((pkg) => (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedPackage(pkg.id)}
                        className={`px-3 py-2 rounded-lg border text-sm transition-all ${
                          selectedPackage === pkg.id
                            ? "border-amber-500 bg-amber-50 text-amber-800 font-medium"
                            : "border-amber-200 text-[#5C3D1E] hover:border-amber-300"
                        }`}
                      >
                        {pkg.name}
                        <div className="text-xs opacity-60">{"price" in pkg ? pkg.price : ""}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="text-[#5C3D1E] text-sm">Approximate Budget</Label>
                  <select
                    value={form.budget}
                    onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
                    className="mt-1 w-full border border-amber-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-amber-400 bg-white text-[#5C3D1E]"
                  >
                    <option value="">Select a range (optional)</option>
                    {BUDGET_OPTIONS.map(b => (
                      <option key={b.value} value={b.value}>{b.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Preferences */}
              <div>
                <h3 className="font-semibold text-[#1C1008] mb-4 flex items-center gap-2 text-base">
                  <Sparkles className="w-4 h-4 text-amber-600" /> Preferences & Notes
                </h3>
                <div className="space-y-4">
                  <div>
                    <Label className="text-[#5C3D1E] text-sm">Flavour Preferences</Label>
                    <Input
                      value={form.flavourPrefs}
                      onChange={e => setForm(f => ({ ...f, flavourPrefs: e.target.value }))}
                      className="mt-1 border-amber-200 focus:border-amber-400"
                      placeholder="e.g. Beef & potato, vegetarian, spicy options..."
                    />
                  </div>
                  <div>
                    <Label className="text-[#5C3D1E] text-sm">Dietary Requirements</Label>
                    <Input
                      value={form.dietaryNeeds}
                      onChange={e => setForm(f => ({ ...f, dietaryNeeds: e.target.value }))}
                      className="mt-1 border-amber-200 focus:border-amber-400"
                      placeholder="e.g. Gluten-free, halal, nut-free, vegan..."
                    />
                  </div>
                  <div>
                    <Label className="text-[#5C3D1E] text-sm">Additional Details</Label>
                    <textarea
                      value={form.message}
                      onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                      className="mt-1 w-full border border-amber-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-amber-400 min-h-[100px] resize-none bg-white text-[#5C3D1E]"
                      placeholder="Tell us anything else about your event — theme, setup requirements, timing, special requests..."
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitMutation.isPending}
                className="w-full bg-[#C8860A] hover:bg-[#A06A08] text-white py-4 rounded-full font-semibold text-lg transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {submitMutation.isPending ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending Inquiry...
                  </>
                ) : (
                  <>
                    Send Catering Inquiry <ChevronRight className="w-5 h-5" />
                  </>
                )}
              </button>
              <p className="text-center text-xs text-[#5C3D1E]/50">
                We respond within 24 hours. Or call us directly at{" "}
                <a href="tel:+14165754421" className="text-amber-600">(416) 575-4421</a>
              </p>
            </form>
          )}
        </div>
      </section>

      {/* ── WHOLESALE / SYSCO CTA ─────────────────────────────────────────── */}
      <section className="py-14 bg-[#1C1008] text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-playfair text-2xl font-bold mb-3">Food Service & Wholesale</h2>
          <p className="text-amber-200 mb-6 leading-relaxed">
            Restaurant, grocery store, or food service operator? We supply frozen empanadas
            through <strong className="text-amber-400">Sysco Canada</strong> at{" "}
            <strong className="text-amber-400">$2.25/unit</strong> for orders of 100+.
            The same hand-crafted recipe — at scale.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:+14165754421"
              className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-full font-semibold transition-colors"
            >
              <Phone className="w-4 h-4" /> Call (416) 575-4421
            </a>
            <a
              href="mailto:info@realempanada.com"
              className="inline-flex items-center justify-center gap-2 border border-amber-500/40 hover:border-amber-400 text-amber-200 px-6 py-3 rounded-full font-semibold transition-colors"
            >
              <Mail className="w-4 h-4" /> Email Us
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
