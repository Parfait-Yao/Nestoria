import { BadgeCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import { getAgencyById } from "@/lib/data/agencies";
import { getAvatarBgClass, getInitials, AVATAR_TEXT_CLASS } from "@/lib/avatar-color";

export function AgencyBadge({ tenantId, className }: { tenantId: string; className?: string }) {
  const agency = getAgencyById(tenantId);
  if (!agency) return null;

  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs text-muted-foreground", className)}>
      <span
        className={cn(
          "flex h-4 w-4 flex-none items-center justify-center rounded-[5px] text-[8px] font-bold",
          getAvatarBgClass(agency.id),
          AVATAR_TEXT_CLASS
        )}
        aria-hidden
      >
        {getInitials(agency.name).slice(0, 1)}
      </span>
      Publié par <span className="font-medium text-foreground">{agency.name}</span>
      {agency.verified ? <BadgeCheck className="h-3.5 w-3.5 text-info" aria-label="Agence vérifiée" /> : null}
    </span>
  );
}
