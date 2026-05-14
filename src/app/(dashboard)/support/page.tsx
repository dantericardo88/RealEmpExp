"use client";

import { useState, useTransition, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  LifeBuoy, Plus, Camera, Send, Clock,
  CheckCircle2, Loader2, MessageSquare
} from "lucide-react";
import { createTicket, updateTicketMediaUrls } from "@/app/actions/support";
import { createClient } from "@/lib/supabase/client";
import { uploadSupportAttachment } from "@/lib/supabase/storage";

const categories = [
  "Delivery issue", "Wrong items", "Missing items", "Quality concern",
  "Billing question", "Subscription change", "Other",
];

interface Ticket {
  id: string; subject: string; status: string; category: string; created_at: string; priority: string;
}

export default function SupportPage() {
  const [isPending, startTransition] = useTransition();
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("support_tickets")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (data) setTickets(data);
      setLoaded(true);
    }
    load();
  }, []);

  function handleSubmit() {
    if (!subject || !category || !description) return;
    startTransition(async () => {
      const result = await createTicket({ subject, description, category });
      if (result.data) {
        const ticket = result.data;

        // Upload attachments if any
        if (attachments.length > 0) {
          const supabase = createClient();
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const uploadedUrls: string[] = [];
            for (const file of attachments) {
              const uploadResult = await uploadSupportAttachment(file, user.id, ticket.id);
              if ("url" in uploadResult) {
                uploadedUrls.push(uploadResult.url);
              }
            }
            if (uploadedUrls.length > 0) {
              await updateTicketMediaUrls(ticket.id, uploadedUrls);
            }
          }
        }

        setTickets((prev) => [ticket as Ticket, ...prev]);
        setShowNewTicket(false);
        setSubject("");
        setCategory("");
        setDescription("");
        setAttachments([]);
      }
    });
  }

  const openTickets = tickets.filter((t) => !["resolved", "closed"].includes(t.status));
  const resolvedTickets = tickets.filter((t) => ["resolved", "closed"].includes(t.status));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">We&apos;re Here to Help</h1>
          <p className="mt-1 text-sm text-warm-500">Something not right? Let us know and we&apos;ll make it right — that&apos;s our promise.</p>
        </div>
        <Button onClick={() => setShowNewTicket(!showNewTicket)}>
          <Plus className="h-4 w-4" /> New Ticket
        </Button>
      </div>

      {showNewTicket && (
        <Card className="border-brand-700">
          <CardHeader>
            <CardTitle>Tell Us What Happened</CardTitle>
            <CardDescription>Every detail helps us fix it faster. We typically respond within a few hours.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-warm-700">Category</label>
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">Subject</label>
              <Input placeholder="Brief description of the issue" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">Description</label>
              <Textarea placeholder="Tell us more about what happened..." rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">Attach Photos (optional)</label>
              <div className="mt-2 flex items-center gap-3">
                <label className={buttonVariants({ variant: "outline", size: "sm", className: "cursor-pointer" })}>
                  <Camera className="h-4 w-4" /> Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (!e.target.files) return;
                      const incoming = Array.from(e.target.files);
                      const combined = [...attachments, ...incoming];
                      if (combined.length > 5) { alert("Maximum 5 photos allowed."); return; }
                      const totalBytes = combined.reduce((sum, f) => sum + f.size, 0);
                      if (totalBytes > 50 * 1024 * 1024) { alert("Total attachment size must be under 50 MB."); return; }
                      setAttachments(combined);
                    }}
                  />
                </label>
                {attachments.length > 0 ? (
                  <span className="text-xs text-green-600">{attachments.length} photo{attachments.length > 1 ? "s" : ""} attached</span>
                ) : (
                  <span className="text-xs text-warm-400">Photos help us resolve issues faster</span>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSubmit} disabled={isPending || !subject || !category || !description}>
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {isPending ? "Submitting..." : "Submit Ticket"}
              </Button>
              <Button variant="outline" onClick={() => setShowNewTicket(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="open">
        <TabsList>
          <TabsTrigger value="open">Open Tickets ({openTickets.length})</TabsTrigger>
          <TabsTrigger value="resolved">Resolved ({resolvedTickets.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="open">
          {openTickets.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <LifeBuoy className="mx-auto h-10 w-10 text-warm-300" />
                <p className="mt-3 text-sm text-warm-400">All clear! No open tickets.</p>
                <p className="mt-1 text-xs text-warm-400">
                  Something not right with your order?{" "}
                  <button onClick={() => setShowNewTicket(true)} className="text-brand-500 font-medium">Let us know</button>
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {openTickets.map((ticket) => (
                <Card key={ticket.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <MessageSquare className="h-5 w-5 text-warm-400" />
                      <div>
                        <p className="font-medium text-warm-900">{ticket.subject}</p>
                        <p className="text-xs text-warm-400">{ticket.category} &middot; {new Date(ticket.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <Badge variant="warning">{ticket.status}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="resolved">
          {resolvedTickets.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-warm-300" />
                <p className="mt-3 text-sm text-warm-400">No resolved tickets yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {resolvedTickets.map((ticket) => (
                <Card key={ticket.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                      <div>
                        <p className="font-medium text-warm-900">{ticket.subject}</p>
                        <p className="text-xs text-warm-400">{ticket.category} &middot; {new Date(ticket.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <Badge variant="success">{ticket.status}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* FAQ */}
      <Card>
        <CardHeader><CardTitle>Frequently Asked Questions</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {[
            { q: "How do I skip a delivery?", a: "Go to Deliveries, find the upcoming delivery, and click 'Skip'. You must do this before the edit deadline." },
            { q: "Can I change my delivery day?", a: "Yes! Go to Account Settings and update your preferred delivery day. Changes take effect on your next cycle." },
            { q: "How do refunds and credits work?", a: "If there's an issue with your delivery, submit a ticket and we'll issue credits to your account. Credits are applied automatically to your next order." },
            { q: "How do I cancel my subscription?", a: "Go to Account Settings and click 'Cancel Subscription'. You can reactivate anytime." },
          ].map((faq, i) => (
            <div key={i} className="rounded-lg border border-warm-100 p-4">
              <p className="font-medium text-warm-900">{faq.q}</p>
              <p className="mt-1 text-sm text-warm-500">{faq.a}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
