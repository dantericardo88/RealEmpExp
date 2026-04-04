import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { LifeBuoy } from "lucide-react";
import { ManageTicketButton } from "@/components/admin/support-actions";
import type { TicketStatus } from "@/types/database";

const statusVariant: Record<TicketStatus, "default" | "success" | "warning" | "destructive" | "secondary"> = {
  new: "destructive",
  triaged: "warning",
  assigned: "warning",
  in_progress: "default",
  resolved: "success",
  closed: "secondary",
};

const priorityVariant: Record<string, "default" | "success" | "warning" | "destructive" | "secondary"> = {
  urgent: "destructive",
  high: "warning",
  medium: "default",
  low: "secondary",
};

export default async function SupportAdminPage() {
  const supabase = await createClient();
  const { data: tickets } = await supabase
    .from("support_tickets")
    .select("*, profiles:user_id(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">Support Tickets</h1>
          <p className="mt-1 text-sm text-warm-500">Manage customer issues and resolutions</p>
        </div>
        <div />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-warm-100 bg-warm-200">
                  <th className="p-4 text-left font-medium text-warm-500">Ticket</th>
                  <th className="p-4 text-left font-medium text-warm-500">Customer</th>
                  <th className="p-4 text-left font-medium text-warm-500">Category</th>
                  <th className="p-4 text-left font-medium text-warm-500">Priority</th>
                  <th className="p-4 text-left font-medium text-warm-500">Status</th>
                  <th className="p-4 text-left font-medium text-warm-500">Created</th>
                  <th className="p-4 text-right font-medium text-warm-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {!tickets?.length ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-warm-400">
                      <LifeBuoy className="mx-auto h-8 w-8 text-warm-300" />
                      <p className="mt-2">No support tickets</p>
                    </td>
                  </tr>
                ) : (
                  tickets.map((ticket) => {
                    const customer = (ticket as unknown as { profiles: { full_name: string; email: string } }).profiles;
                    return (
                      <tr key={ticket.id} className="border-b border-warm-200 hover:bg-warm-200">
                        <td className="p-4">
                          <p className="font-medium text-warm-900">{ticket.subject}</p>
                          <p className="text-xs text-warm-400 font-mono">{ticket.id.slice(0, 8)}</p>
                        </td>
                        <td className="p-4">
                          <p className="font-medium">{customer?.full_name ?? "Unknown"}</p>
                          <p className="text-xs text-warm-400">{customer?.email ?? ""}</p>
                        </td>
                        <td className="p-4">{ticket.category}</td>
                        <td className="p-4">
                          <Badge variant={priorityVariant[ticket.priority] ?? "secondary"}>
                            {ticket.priority}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <Badge variant={statusVariant[ticket.status as TicketStatus]}>
                            {ticket.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-warm-500">{formatDate(ticket.created_at)}</td>
                        <td className="p-4 text-right">
                          <ManageTicketButton ticketId={ticket.id} currentStatus={ticket.status} currentPriority={ticket.priority} />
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
