import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function SpecChip({ icon: Icon, value, label, className }: { icon: LucideIcon; value: React.ReactNode; label?: string; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center gap-1 rounded-xl bg-muted/60 px-3 py-2 text-center", className)}>
      <Icon className="h-4 w-4 text-muted-foreground" />
      <span className="text-sm font-semibold leading-none">{value}</span>
      {label ? <span className="text-[10px] text-muted-foreground">{label}</span> : null}
    </div>
  );
}

export function SpecInline({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <Icon className="h-3.5 w-3.5" />
      {children}
    </span>
  );
}
