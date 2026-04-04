"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { updateTicketStatus, updateTicketPriority } from "@/app/actions/admin";

export function ManageTicketButton({ ticketId, currentStatus, currentPriority }: {
  ticketId: string; currentStatus: string; currentPriority: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(currentStatus);
  const [priority, setPriority] = useState(currentPriority);
  const [error, setError] = useState("");

  function handleSave() {
    setError("");
    startTransition(async () => {
      if (status !== currentStatus) {
        const res = await updateTicketStatus(ticketId, status);
        if ("error" in res && res.error) { setError(res.error); return; }
      }
      if (priority !== currentPriority) {
        const res = await updateTicketPriority(ticketId, priority);
        if ("error" in res && res.error) { setError(res.error); return; }
      }
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>Manage</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Manage Ticket</DialogTitle></DialogHeader>
          {error && <div className="rounded-lg bg-red-500/15 p-3 text-sm text-red-400">{error}</div>}
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-warm-700">Status</label>
              <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="new">New</option>
                <option value="triaged">Triaged</option>
                <option value="assigned">Assigned</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-warm-700">Priority</label>
              <Select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isPending}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
