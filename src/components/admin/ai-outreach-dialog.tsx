"use client";

import * as React from "react";
import { Loader2, Send, Sparkles } from "lucide-react";

import {
  generateOutreachDraftsAction,
  sendOutreachMessagesAction,
  type OutreachDraft,
} from "@/app/admin/(app)/messagerie/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface OutreachLocataire {
  id: string;
  name: string;
  phone: string;
}

const INSTRUCTION_PRESETS = [
  "Rappelle poliment que le loyer est en retard et demande une régularisation rapide.",
  "Informe d'une intervention de maintenance prévue dans l'immeuble cette semaine.",
  "Remercie pour le paiement du loyer et souhaite une bonne fin de mois.",
];

export function AiOutreachDialog({ locataires }: { locataires: OutreachLocataire[] }) {
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState<"select" | "review">("select");
  const [instruction, setInstruction] = React.useState("");
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [drafts, setDrafts] = React.useState<OutreachDraft[]>([]);
  const [error, setError] = React.useState<string | undefined>();
  const [generating, startGenerating] = React.useTransition();
  const [sending, startSending] = React.useTransition();

  function reset() {
    setStep("select");
    setInstruction("");
    setSelected(new Set());
    setDrafts([]);
    setError(undefined);
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleGenerate() {
    startGenerating(async () => {
      const result = await generateOutreachDraftsAction(instruction, Array.from(selected));
      if (result.drafts) {
        setDrafts(result.drafts);
        setStep("review");
        setError(undefined);
      } else {
        setError(result.error ?? "Échec de la génération.");
      }
    });
  }

  function handleSend() {
    startSending(async () => {
      await sendOutreachMessagesAction(drafts.map((d) => ({ locataireId: d.locataireId, message: d.message })));
      setOpen(false);
      reset();
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-full rounded-full border-primary/30 text-primary hover:bg-primary/10"
        onClick={() => setOpen(true)}
      >
        <Sparkles className="h-4 w-4" /> Agent IA
      </Button>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> Agent IA — messages aux locataires
          </DialogTitle>
        </DialogHeader>

        {step === "select" ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Instruction pour l&apos;agent</Label>
              <Textarea
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                rows={3}
                placeholder="Ex : rappelle le paiement du loyer en retard et propose de contacter l'agence."
              />
              <div className="flex flex-wrap gap-1.5">
                {INSTRUCTION_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setInstruction(preset)}
                    className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:bg-accent"
                  >
                    {preset.slice(0, 28)}…
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Destinataires ({selected.size} sélectionné(s))</Label>
              <div className="flex max-h-52 flex-col gap-1 overflow-y-auto rounded-xl border border-border p-2">
                {locataires.length === 0 ? (
                  <p className="p-2 text-sm text-muted-foreground">Aucun locataire.</p>
                ) : (
                  locataires.map((l) => (
                    <label key={l.id} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-accent">
                      <input
                        type="checkbox"
                        checked={selected.has(l.id)}
                        onChange={() => toggle(l.id)}
                        className="h-4 w-4 rounded border-border accent-primary"
                      />
                      {l.name}
                      <span className="text-xs text-muted-foreground">{l.phone}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            <Button
              type="button"
              className="rounded-full shadow-glow"
              disabled={generating || !instruction.trim() || selected.size === 0}
              onClick={handleGenerate}
            >
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Générer les messages
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-xs text-muted-foreground">Relisez et ajustez chaque message avant l&apos;envoi.</p>
            <div className="flex max-h-80 flex-col gap-3 overflow-y-auto pr-1">
              {drafts.map((draft, i) => (
                <div key={draft.locataireId} className="flex flex-col gap-1.5 rounded-xl border border-border p-3">
                  <p className="text-xs font-semibold text-muted-foreground">À {draft.name}</p>
                  <Textarea
                    value={draft.message}
                    onChange={(e) => {
                      const next = [...drafts];
                      next[i] = { ...draft, message: e.target.value };
                      setDrafts(next);
                    }}
                    rows={4}
                    className="text-sm"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between gap-2">
              <Button type="button" variant="ghost" onClick={() => setStep("select")}>
                Retour
              </Button>
              <Button type="button" className="rounded-full shadow-glow" disabled={sending} onClick={handleSend}>
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Envoyer à {drafts.length} destinataire{drafts.length > 1 ? "s" : ""}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
