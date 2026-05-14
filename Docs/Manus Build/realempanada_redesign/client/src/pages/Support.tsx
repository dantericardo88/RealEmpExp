import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { HeadphonesIcon, ChevronLeft, MessageSquare, CheckCircle2 } from "lucide-react";

const CATEGORIES = [
  { value: "catering", label: "Catering Inquiry" },
  { value: "wholesale", label: "Wholesale / Bulk Order" },
  { value: "subscription", label: "Subscription Help" },
  { value: "delivery", label: "Delivery Issue" },
  { value: "billing", label: "Billing Question" },
  { value: "other", label: "Other" },
];

const STATUS_COLORS: Record<string, string> = {
  open: "bg-yellow-100 text-yellow-800",
  in_progress: "bg-blue-100 text-blue-800",
  resolved: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
};

export default function Support() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    subject: "",
    category: "other" as any,
    message: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
  });

  const { data: myTickets } = trpc.support.myTickets.useQuery(undefined, { enabled: isAuthenticated });

  const submitMutation = trpc.support.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Message sent! We'll get back to you within 24 hours.");
    },
    onError: () => toast.error("Failed to send message. Please try again."),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject || !form.message) {
      toast.error("Please fill in the subject and message");
      return;
    }
    submitMutation.mutate(form);
  };

  return (
    <div className="min-h-screen bg-[#FEFAF4]">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-10">
        <button onClick={() => navigate("/dashboard")} className="text-[#8B6914] hover:text-[#1C1008] flex items-center gap-1 text-sm mb-4">
          <ChevronLeft className="w-4 h-4" /> Dashboard
        </button>
        <h1 className="font-playfair text-3xl font-bold text-[#1C1008] mb-2">Support</h1>
        <p className="text-[#8B6914] mb-8">We're here to help. Send us a message and we'll respond within 24 hours.</p>

        {/* Contact Info */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: "Phone", value: "(416) 575-4421", href: "tel:+14165754421" },
            { label: "Email", value: "hello@realempanada.com", href: "mailto:hello@realempanada.com" },
            { label: "Instagram", value: "@realempanadaco", href: "https://instagram.com/realempanadaco" },
          ].map(({ label, value, href }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer"
              className="p-4 bg-white rounded-xl border border-amber-200 hover:border-amber-400 transition-colors">
              <div className="text-xs text-[#8B6914] mb-1">{label}</div>
              <div className="text-sm font-medium text-[#1C1008]">{value}</div>
            </a>
          ))}
        </div>

        {submitted ? (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="flex flex-col items-center py-10 gap-3">
              <CheckCircle2 className="w-12 h-12 text-green-500" />
              <h3 className="font-playfair text-xl font-bold text-green-800">Message Sent!</h3>
              <p className="text-green-700 text-center">We'll get back to you within 24 hours.</p>
              <Button variant="outline" className="mt-2 border-green-300 text-green-700" onClick={() => setSubmitted(false)}>
                Send Another Message
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-amber-200">
            <CardHeader>
              <CardTitle className="font-playfair text-lg text-[#1C1008] flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-amber-500" /> Send a Message
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-[#5C3D1E]">Your Name</Label>
                    <Input value={form.contactName} onChange={e => setForm(f => ({ ...f, contactName: e.target.value }))}
                      className="mt-1 border-amber-200" placeholder="Jane Smith" />
                  </div>
                  <div>
                    <Label className="text-[#5C3D1E]">Email Address</Label>
                    <Input type="email" value={form.contactEmail} onChange={e => setForm(f => ({ ...f, contactEmail: e.target.value }))}
                      className="mt-1 border-amber-200" placeholder="jane@example.com" />
                  </div>
                </div>
                <div>
                  <Label className="text-[#5C3D1E]">Category</Label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as any }))}
                    className="mt-1 w-full border border-amber-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-amber-400">
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <Label className="text-[#5C3D1E]">Subject</Label>
                  <Input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                    className="mt-1 border-amber-200" placeholder="How can we help?" required />
                </div>
                <div>
                  <Label className="text-[#5C3D1E]">Message</Label>
                  <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    className="mt-1 w-full border border-amber-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-amber-400 min-h-[120px] resize-none"
                    placeholder="Tell us more..." required />
                </div>
                <Button type="submit" className="w-full bg-[#C8860A] hover:bg-[#A06A08] text-white"
                  disabled={submitMutation.isPending}>
                  {submitMutation.isPending ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Previous tickets */}
        {isAuthenticated && myTickets && myTickets.length > 0 && (
          <div className="mt-8">
            <h2 className="font-playfair text-xl font-bold text-[#1C1008] mb-4 flex items-center gap-2">
              <HeadphonesIcon className="w-5 h-5 text-amber-500" /> My Tickets
            </h2>
            <div className="space-y-3">
              {myTickets.map(ticket => (
                <div key={ticket.id} className="p-4 bg-white rounded-xl border border-amber-100">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-medium text-[#1C1008] text-sm">{ticket.subject}</div>
                      <div className="text-xs text-[#8B6914] mt-0.5">
                        {new Date(ticket.createdAt).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })}
                      </div>
                    </div>
                    <Badge className={STATUS_COLORS[ticket.status] ?? "bg-gray-100 text-gray-800"}>
                      {ticket.status.replace("_", " ")}
                    </Badge>
                  </div>
                  {ticket.adminResponse && (
                    <div className="mt-3 p-3 bg-amber-50 rounded-lg text-sm text-[#5C3D1E]">
                      <div className="text-xs font-semibold text-amber-700 mb-1">Our Response:</div>
                      {ticket.adminResponse}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
