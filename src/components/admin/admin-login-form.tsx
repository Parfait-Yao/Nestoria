"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Building2, Loader2 } from "lucide-react";

import { loginAction, type LoginState } from "@/app/admin/connexion/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GlassPanel } from "@/components/ui/glass-panel";

const INITIAL_STATE: LoginState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full shadow-glow" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      Se connecter
    </Button>
  );
}

export function AdminLoginForm({ redirectTo }: { redirectTo: string }) {
  const [state, formAction] = useFormState(loginAction, INITIAL_STATE);

  return (
    <GlassPanel intensity="strong" className="w-full max-w-sm p-6 shadow-soft-lg sm:p-8">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-primary-foreground shadow-glow">
          <Building2 className="h-5 w-5" />
        </span>
        <h1 className="text-lg font-bold">Espace agence</h1>
        <p className="text-sm text-muted-foreground">Connectez-vous pour gérer votre agence Nestoria.</p>
      </div>

      <form action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="redirectTo" value={redirectTo} />
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required placeholder="vous@agence.ci" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Mot de passe</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" required placeholder="••••••••" />
        </div>
        {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
        <SubmitButton />
      </form>
    </GlassPanel>
  );
}
