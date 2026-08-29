import type { Metadata } from "next";
import { UserCog } from "lucide-react";

import { scopedDb } from "@/lib/session";
import { ROLE_LABELS } from "@/lib/rbac";
import { UserAvatar } from "@/components/ui/user-avatar";
import { Badge } from "@/components/ui/badge";
import { TeamMemberCreateDialog } from "@/components/admin/team-member-create-dialog";
import { TeamMemberControls } from "@/components/admin/team-member-controls";

export const metadata: Metadata = { title: "Équipe — Admin Nestoria" };

export default async function AgentsPage() {
  const { session, db } = await scopedDb("agents:manage");
  const members = await db.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Équipe</h1>
          <p className="text-sm text-muted-foreground">{members.length} membre(s) — gérez les rôles et permissions.</p>
        </div>
        <TeamMemberCreateDialog />
      </div>

      {members.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
          <UserCog className="h-8 w-8" />
          <p>Aucun membre.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {members.map((member) => (
            <div key={member.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-soft">
              <div className="flex items-center gap-3">
                <UserAvatar userId={member.id} name={member.name} />
                <div>
                  <p className="font-medium">
                    {member.name}
                    {member.id === session.user.id ? <span className="ml-2 text-xs text-muted-foreground">(vous)</span> : null}
                  </p>
                  <p className="text-sm text-muted-foreground">{member.email}</p>
                </div>
              </div>
              <div className="hidden sm:block">
                <Badge variant="outline" className="mb-1">
                  {ROLE_LABELS[member.role]}
                </Badge>
              </div>
              <TeamMemberControls userId={member.id} role={member.role} active={member.active} isSelf={member.id === session.user.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
