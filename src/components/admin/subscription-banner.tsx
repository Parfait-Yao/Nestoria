import { AlertTriangle } from "lucide-react";

export function SubscriptionBanner({ graceEndsAt }: { graceEndsAt: Date | null }) {
  return (
    <div className="flex items-center gap-3 border-b border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive sm:px-7">
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <p>
        Paiement requis pour continuer. Votre espace est en lecture seule
        {graceEndsAt ? ` depuis le ${graceEndsAt.toLocaleDateString("fr-FR")}` : ""} — contactez Nestoria pour régulariser.
      </p>
    </div>
  );
}
