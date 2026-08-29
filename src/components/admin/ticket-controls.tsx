"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import { updateTicketAction } from "@/app/admin/(app)/tickets/actions";
import { LABELS, TICKET_PRIORITY, TICKET_STATUS } from "@/lib/admin/constants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function TicketControls({
  ticketId,
  status,
  priority,
}: {
  ticketId: string;
  status: (typeof TICKET_STATUS)[number];
  priority: (typeof TICKET_PRIORITY)[number];
}) {
  const [pending, startTransition] = React.useTransition();

  function submit(field: "status" | "priority", value: string) {
    const fd = new FormData();
    fd.set("ticketId", ticketId);
    fd.set(field, value);
    startTransition(() => updateTicketAction(fd));
  }

  return (
    <div className="flex items-center gap-1.5">
      <Select value={status} onValueChange={(v) => submit("status", v)}>
        <SelectTrigger className="h-8 flex-1 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {TICKET_STATUS.map((s) => (
            <SelectItem key={s} value={s}>
              {LABELS.ticketStatus[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={priority} onValueChange={(v) => submit("priority", v)}>
        <SelectTrigger className="h-8 flex-1 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {TICKET_PRIORITY.map((p) => (
            <SelectItem key={p} value={p}>
              {LABELS.ticketPriority[p]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {pending ? <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-muted-foreground" /> : null}
    </div>
  );
}
