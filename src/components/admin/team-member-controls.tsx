"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import { updateTeamMemberAction } from "@/app/admin/(app)/agents/actions";
import { ROLE_LABELS, type Role } from "@/lib/rbac";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

const ROLES: Role[] = ["owner", "agent", "comptable"];

export function TeamMemberControls({ userId, role, active, isSelf }: { userId: string; role: Role; active: boolean; isSelf: boolean }) {
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | undefined>();

  function submit(field: "role" | "active", value: string) {
    const fd = new FormData();
    fd.set(field, value);
    startTransition(async () => {
      try {
        await updateTeamMemberAction(userId, fd);
        setError(undefined);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Erreur.");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-3">
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" /> : null}
        <Select value={role} onValueChange={(v) => submit("role", v)} disabled={isSelf}>
          <SelectTrigger className="h-8 w-40 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {ROLE_LABELS[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-1.5">
          <Switch checked={active} disabled={isSelf} onCheckedChange={(checked) => submit("active", String(checked))} />
          <span className="text-xs text-muted-foreground">{active ? "Actif" : "Inactif"}</span>
        </div>
      </div>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
