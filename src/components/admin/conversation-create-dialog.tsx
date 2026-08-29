"use client";

import * as React from "react";
import { Loader2, Plus } from "lucide-react";
import { useFormStatus } from "react-dom";

import { createConversationAction } from "@/app/admin/(app)/messagerie/actions";
import { CONVERSATION_KIND } from "@/lib/admin/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full shadow-glow" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      Créer
    </Button>
  );
}

const KIND_LABEL: Record<(typeof CONVERSATION_KIND)[number], string> = { locataire: "Locataire", visiteur: "Visiteur intéressé" };

export function ConversationCreateDialog() {
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="w-full">
          <Plus className="h-4 w-4" /> Nouvelle conversation
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Nouvelle conversation</DialogTitle>
        </DialogHeader>
        <form action={createConversationAction} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="participantName">Nom</Label>
            <Input id="participantName" name="participantName" required minLength={2} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="participantContact">Contact (téléphone/email)</Label>
            <Input id="participantContact" name="participantContact" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Type</Label>
            <Select name="kind" defaultValue="visiteur">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONVERSATION_KIND.map((k) => (
                  <SelectItem key={k} value={k}>
                    {KIND_LABEL[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <SubmitButton />
        </form>
      </DialogContent>
    </Dialog>
  );
}
