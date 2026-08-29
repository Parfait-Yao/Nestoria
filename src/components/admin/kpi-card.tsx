import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

const TONES = {
  primary: "bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-glow",
  secondary:
    "bg-gradient-to-br from-secondary to-secondary/70 text-secondary-foreground shadow-[0_0_0_1px_hsl(var(--secondary)/0.15),0_8px_24px_-4px_hsl(var(--secondary)/0.45)]",
  success:
    "bg-gradient-to-br from-success to-success/70 text-success-foreground shadow-[0_0_0_1px_hsl(var(--success)/0.15),0_8px_24px_-4px_hsl(var(--success)/0.45)]",
  info: "bg-gradient-to-br from-info to-info/70 text-info-foreground shadow-[0_0_0_1px_hsl(var(--info)/0.15),0_8px_24px_-4px_hsl(var(--info)/0.45)]",
} as const;

export function KpiCard({
  label,
  value,
  suffix,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: React.ReactNode;
  suffix?: React.ReactNode;
  icon: LucideIcon;
  tone?: keyof typeof TONES;
}) {
  return (
    <Card className="rounded-2xl border-border/70 shadow-soft transition-transform hover:-translate-y-0.5">
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1.5 truncate text-2xl font-bold tracking-tight">
            {value}
            {suffix ? <span className="ml-1 text-sm font-normal text-muted-foreground">{suffix}</span> : null}
          </p>
        </div>
        <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl", TONES[tone])}>
          <Icon className="h-5 w-5" />
        </span>
      </CardContent>
    </Card>
  );
}
