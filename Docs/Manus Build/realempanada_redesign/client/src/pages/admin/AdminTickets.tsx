import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { TicketIcon, MessageSquare, Loader2, Send } from "lucide-react";
import AdminLayout from "@/components/layout/AdminLayout";

const STATUS_STYLES: Record<string, string> = {
  open: "bg-yellow-50 text-yellow-700 border-yellow-200",
  in_progress: "bg-blue-50 text-blue-700 border-blue-200",
  resolved: "bg-green-50 text-green-700 border-green-200",
  closed: "bg-gray-100 text-gray-600 border-gray-200",
};

const CATEGORY_STYLES: Record<string, string> = {
  catering: "bg-purple-50 text-purple-700",
  wholesale: "bg-orange-50 text-orange-700",
  subscription: "bg-amber-50 text-amber-700",
  delivery: "bg-blue-50 text-blue-700",
  billing: "bg-red-50 text-red-700",
  other: "bg-gray-100 text-gray-600",
};

export default function AdminTickets() {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [respondingId, setRespondingId] = useState<number | null>(null);
  const [responseText, setResponseText] = useState("");

  const { data: tickets, isLoading } = trpc.support.adminList.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const respondMutation = trpc.support.adminRespond.useMutation({
    onSuccess: () => {
      toast.success("Response sent");
      setRespondingId(null);
      setResponseText("");
      utils.support.adminList.invalidate();
    },
    onError: () => toast.error("Failed to send response"),
  });

  const openTickets = tickets?.filter(t => t.status === "open" || t.status === "in_progress") ?? [];

  return (
    <AdminLayout title={`Support Tickets (${openTickets.length} open)`}>
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      ) : !tickets?.length ? (
        <div className="text-center py-20">
          <TicketIcon className="w-12 h-12 text-amber-300 mx-auto mb-3" />
          <p className="text-[#8B6914]">No support tickets yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="bg-white border border-amber-100 rounded-xl p-5 shadow-sm">
              {/* Ticket header */}
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MessageSquare className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-[#1C1008]">{ticket.subject}</div>
                    <div className="text-xs text-[#8B6914] mt-0.5">
                      {ticket.contactName ?? `User #${ticket.userId}`}
                      {ticket.contactEmail && ` · ${ticket.contactEmail}`}
                      {" · "}{new Date(ticket.createdAt).toLocaleDateString("en-CA")}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs ${CATEGORY_STYLES[ticket.category] ?? "bg-gray-100 text-gray-600"}`}>
                    {ticket.category}
                  </Badge>
                  <Badge className={`text-xs ${STATUS_STYLES[ticket.status] ?? "bg-gray-100 text-gray-600"}`}>
                    {ticket.status.replace("_", " ")}
                  </Badge>
                </div>
              </div>

              {/* Message */}
              <div className="bg-amber-50/50 rounded-lg p-3 text-sm text-[#5C3D1E] mb-3">
                {ticket.message}
              </div>

              {/* Guest count for catering */}
              {ticket.guestCount && (
                <div className="text-xs text-amber-700 mb-3">
                  Guest count: <span className="font-semibold">{ticket.guestCount}</span>
                </div>
              )}

              {/* Admin response */}
              {ticket.adminResponse && (
                <div className="border border-green-200 bg-green-50 rounded-lg p-3 text-sm text-green-800 mb-3">
                  <div className="text-xs font-semibold text-green-600 mb-1">Admin Response:</div>
                  {ticket.adminResponse}
                </div>
              )}

              {/* Respond form */}
              {respondingId === ticket.id ? (
                <div className="space-y-2">
                  <textarea
                    value={responseText}
                    onChange={e => setResponseText(e.target.value)}
                    placeholder="Type your response..."
                    rows={3}
                    className="w-full border border-amber-200 rounded-lg p-3 text-sm text-[#1C1008] focus:outline-none focus:border-amber-400 resize-none"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="bg-[#C8860A] hover:bg-[#A06A08] text-white"
                      onClick={() => respondMutation.mutate({ id: ticket.id, response: responseText, status: "resolved" })}
                      disabled={!responseText.trim() || respondMutation.isPending}
                    >
                      {respondMutation.isPending ? <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Sending…</> : <><Send className="w-3 h-3 mr-1" /> Send & Resolve</>}
                    </Button>
                    <Button size="sm" variant="ghost" className="text-[#8B6914]" onClick={() => setRespondingId(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="border-amber-200 text-[#8B6914] hover:bg-amber-50 hover:border-amber-400"
                  onClick={() => { setRespondingId(ticket.id); setResponseText(ticket.adminResponse ?? ""); }}
                >
                  <MessageSquare className="w-3 h-3 mr-1" />
                  {ticket.adminResponse ? "Edit Response" : "Respond"}
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
