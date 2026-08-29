"use client";

import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function AdminAppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const isSubscriptionBlocked = error.message.includes("Paiement requis");

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
      <AlertTriangle className="h-8 w-8 text-destructive" />
      <p className="font-medium text-destructive">{isSubscriptionBlocked ? error.message : "Une erreur est survenue."}</p>
      {!isSubscriptionBlocked ? (
        <Button type="button" variant="outline" onClick={reset}>
          Réessayer
        </Button>
      ) : null}
    </div>
  );
}
