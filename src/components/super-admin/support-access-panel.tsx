"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Eye, Loader2, ShieldAlert } from "lucide-react";

import { requestSupportAccessAction, type SupportAccessState } from "@/app/super-admin/(app)/agences/[id]/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const INITIAL_STATE: SupportAccessState = { granted: false };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="destructive" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
      Accéder (journalisé)
    </Button>
  );
}

export function SupportAccessPanel({ tenantId }: { tenantId: string }) {
  const [state, formAction] = useFormState(requestSupportAccessAction, INITIAL_STATE);

  return (
    <Card className="rounded-2xl border-destructive/30 shadow-soft">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-destructive">
          <ShieldAlert className="h-4 w-4" /> Accès support (données locataires)
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Hors facturation/usage, l&apos;accès aux messages et documents des locataires est bloqué par défaut. Toute
          consultation ici est journalisée dans le registre d&apos;audit avec le motif saisi.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!state.granted ? (
          <form action={formAction} className="flex flex-col gap-3">
            <input type="hidden" name="tenantId" value={tenantId} />
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="reason">Motif de l&apos;accès support</Label>
              <Textarea id="reason" name="reason" required minLength={5} placeholder="Ex : ticket support #482, litige facturation…" />
            </div>
            {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
            <SubmitButton />
          </form>
        ) : (
          <div className="flex flex-col gap-5">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Conversations ({state.conversations?.length ?? 0})
              </p>
              {state.conversations && state.conversations.length > 0 ? (
                <ul className="flex flex-col gap-1.5 text-sm">
                  {state.conversations.map((c) => (
                    <li key={c.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                      <span>{c.participantName}</span>
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline">{c.kind}</Badge>
                        {c.messageCount} message(s) · {c.lastMessageAt.toLocaleDateString("fr-FR")}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Aucune conversation.</p>
              )}
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Documents ({state.documents?.length ?? 0})
              </p>
              {state.documents && state.documents.length > 0 ? (
                <ul className="flex flex-col gap-1.5 text-sm">
                  {state.documents.map((d) => (
                    <li key={d.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                      <a href={d.url} target="_blank" rel="noreferrer" className="hover:underline">
                        {d.name}
                      </a>
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline">{d.type}</Badge>
                        {d.locataireName} · {d.createdAt.toLocaleDateString("fr-FR")}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Aucun document.</p>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
