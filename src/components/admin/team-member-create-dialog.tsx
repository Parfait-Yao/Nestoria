"use client";

import * as React from "react";
import { Loader2, Plus } from "lucide-react";
import { useFormStatus } from "react-dom";

import { createTeamMemberAction } from "@/app/admin/(app)/agents/actions";
import { ROLE_LABELS, type Role } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const ROLES: Role[] = ["owner", "agent", "comptable"];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full shadow-glow" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      Ajouter au groupe
    </Button>
  );
}

export function TeamMemberCreateDialog() {
  const [open, setOpen] = React.useState(false);
  const [error, setError] = React.useState<string | undefined>();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-full shadow-glow">
          <Plus className="h-4 w-4" /> Inviter un membre
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nouveau membre de l’équipe</DialogTitle>
        </DialogHeader>
        <form
          action={async (formData) => {
            try {
              await createTeamMemberAction(formData);
              setError(undefined);
              setOpen(false);
            } catch (e) {
              setError(e instanceof Error ? e.message : "Erreur inconnue.");
            }
          }}
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Nom complet</Label>
            <Input id="name" name="name" required minLength={2} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Mot de passe temporaire</Label>
            <Input id="password" name="password" type="password" required minLength={8} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Rôle</Label>
            <Select name="role" defaultValue="agent">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <SubmitButton />
        </form>
      </DialogContent>
    </Dialog>
  );
}
