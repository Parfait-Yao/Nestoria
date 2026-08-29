import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function RelevanceBadge({ score, className }: { score: number; className?: string }) {
  const variant = score >= 80 ? "success" : score >= 55 ? "warning" : "outline";
  return (
    <Badge variant={variant} className={cn("gap-1", className)}>
      <Sparkles className="h-3 w-3" />
      {score}% pertinent
    </Badge>
  );
}
