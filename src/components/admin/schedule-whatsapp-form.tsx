"use client";

import * as React from "react";
import { Loader2, Plus, Send, Sparkles, X } from "lucide-react";

import { generateScheduledMessageDraftAction, scheduleWhatsappMessageAction } from "@/app/admin/(app)/agent-ia/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface WhatsappLocataire {
  id: string;
  name: string;
  phone: string;
}

interface AdHocContact {
  key: string;
  name: string;
  phone: string;
}

export function ScheduleWhatsappForm({ locataires }: { locataires: WhatsappLocataire[] }) {
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [contacts, setContacts] = React.useState<AdHocContact[]>([]);
  const [message, setMessage] = React.useState("");
  const [showAiInstruction, setShowAiInstruction] = React.useState(false);
  const [instruction, setInstruction] = React.useState("");
  const [scheduledFor, setScheduledFor] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const [success, setSuccess] = React.useState<string | undefined>();
  const [drafting, startDrafting] = React.useTransition();
  const [sending, startSending] = React.useTransition();

  function toggleLocataire(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function addContact() {
    setContacts((prev) => [...prev, { key: `${Date.now()}-${prev.length}`, name: "", phone: "" }]);
  }

  function updateContact(key: string, field: "name" | "phone", value: string) {
    setContacts((prev) => prev.map((c) => (c.key === key ? { ...c, [field]: value } : c)));
  }

  function removeContact(key: string) {
    setContacts((prev) => prev.filter((c) => c.key !== key));
  }

  const recipientCount = selected.size + contacts.filter((c) => c.name.trim() && c.phone.trim()).length;
  const singleRecipientName =
    recipientCount === 1
      ? (selected.size === 1 ? locataires.find((l) => selected.has(l.id))?.name : contacts.find((c) => c.name.trim())?.name)
      : undefined;

  function handleGenerateDraft() {
    if (!instruction.trim()) return;
    startDrafting(async () => {
      const result = await generateScheduledMessageDraftAction(instruction, singleRecipientName);
      if (result.message) {
        setMessage(result.message);
        setError(undefined);
      } else {
        setError(result.error ?? "Échec de la génération.");
      }
    });
  }

  function handleSubmit() {
    setError(undefined);
    setSuccess(undefined);

    const recipients = [
      ...locataires
        .filter((l) => selected.has(l.id))
        .map((l) => ({ locataireId: l.id, name: l.name, phone: l.phone })),
      ...contacts
        .filter((c) => c.name.trim() && c.phone.trim())
        .map((c) => ({ name: c.name.trim(), phone: c.phone.trim() })),
    ];

    if (!message.trim() || !scheduledFor || recipients.length === 0) {
      setError("Renseignez le message, la date et au moins un destinataire.");
      return;
    }

    startSending(async () => {
      try {
        await scheduleWhatsappMessageAction({ message, scheduledFor, recipients });
        setSuccess("Envoi programmé avec succès.");
        setSelected(new Set());
        setContacts([]);
        setMessage("");
        setInstruction("");
        setShowAiInstruction(false);
        setScheduledFor("");
      } catch {
        setError("Échec de la programmation.");
      }
    });
  }

  const disabled = sending || !message.trim() || !scheduledFor || recipientCount === 0;

  return (
    <Card className="flex flex-col gap-6 rounded-2xl p-5 shadow-soft">
      <div className="flex flex-col gap-3">
        <Label className="text-sm font-semibold">Destinataires ({recipientCount} sélectionné(s))</Label>

        <div className="flex max-h-48 flex-col gap-1 overflow-y-auto rounded-xl border border-border p-2">
          {locataires.length === 0 ? (
            <p className="p-2 text-sm text-muted-foreground">Aucun locataire enregistré.</p>
          ) : (
            locataires.map((l) => (
              <label key={l.id} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-accent">
                <input
                  type="checkbox"
                  checked={selected.has(l.id)}
                  onChange={() => toggleLocataire(l.id)}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                {l.name}
                <span className="text-xs text-muted-foreground">{l.phone}</span>
              </label>
            ))
          )}
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground">Contacts additionnels</p>
          {contacts.map((c) => (
            <div key={c.key} className="flex items-center gap-2">
              <Input placeholder="Nom" value={c.name} onChange={(e) => updateContact(c.key, "name", e.target.value)} className="flex-1" />
              <Input
                placeholder="Numéro WhatsApp"
                value={c.phone}
                onChange={(e) => updateContact(c.key, "phone", e.target.value)}
                className="flex-1"
              />
              <Button type="button" variant="ghost" size="icon" onClick={() => removeContact(c.key)} aria-label="Retirer">
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" className="w-fit rounded-full" onClick={addContact}>
            <Plus className="h-4 w-4" /> Ajouter un contact
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">Message</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full border-primary/30 text-primary hover:bg-primary/10"
            onClick={() => setShowAiInstruction((v) => !v)}
          >
            <Sparkles className="h-4 w-4" /> Générer avec l&apos;IA
          </Button>
        </div>

        {showAiInstruction ? (
          <div className="flex flex-col gap-2 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-3">
            <Textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              rows={2}
              placeholder="Décrivez ce que le message doit communiquer…"
            />
            <Button
              type="button"
              size="sm"
              className="w-fit rounded-full shadow-glow"
              disabled={drafting || !instruction.trim()}
              onClick={handleGenerateDraft}
            >
              {drafting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Générer
            </Button>
          </div>
        ) : null}

        <Textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} placeholder="Votre message WhatsApp…" />
      </div>

      <div className="flex flex-col gap-2 sm:max-w-xs">
        <Label className="text-sm font-semibold">Date et heure d&apos;envoi</Label>
        <Input type="datetime-local" value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {success ? <p className="text-sm text-success">{success}</p> : null}

      <Button type="button" className="w-fit rounded-full shadow-glow" disabled={disabled} onClick={handleSubmit}>
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        Programmer l&apos;envoi
      </Button>
    </Card>
  );
}
