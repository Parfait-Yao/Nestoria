"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Loader2, ShieldCheck } from "lucide-react";

import { superAdminLoginAction, type SuperAdminLoginState } from "@/app/super-admin/connexion/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GlassPanel } from "@/components/ui/glass-panel";

const INITIAL_STATE: SuperAdminLoginState = { step: "password" };

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full shadow-glow" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {label}
    </Button>
  );
}

export function SuperAdminLoginForm({ redirectTo }: { redirectTo: string }) {
  const [state, formAction] = useFormState(superAdminLoginAction, INITIAL_STATE);

  return (
    <GlassPanel intensity="strong" className="w-full max-w-sm p-6 shadow-soft-lg sm:p-8">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-primary-foreground shadow-glow">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <h1 className="text-lg font-bold">Super admin</h1>
        <p className="text-sm text-muted-foreground">
          {state.step === "password" && "Accès plateforme — authentification renforcée."}
          {state.step === "enroll" && "Première connexion : activez la double authentification."}
          {state.step === "verify" && "Entrez le code de votre application d'authentification."}
        </p>
      </div>

      {state.step === "password" ? (
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="step" value="password" />
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required placeholder="vous@nestoria.ci" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Mot de passe</Label>
            <Input id="password" name="password" type="password" autoComplete="current-password" required placeholder="••••••••" />
          </div>
          {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
          <SubmitButton label="Continuer" />
        </form>
      ) : null}

      {state.step === "enroll" ? (
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="step" value="enroll" />
          <input type="hidden" name="email" value={state.email} />
          <input type="hidden" name="redirectTo" value={redirectTo} />
          {state.qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={state.qr} alt="QR code d'activation" className="mx-auto h-40 w-40 rounded-lg border border-border" />
          ) : null}
          <p className="text-center text-xs text-muted-foreground">
            Scannez avec Google Authenticator / Authy, ou saisissez la clé manuellement :{" "}
            <span className="break-all font-mono text-foreground">{state.secret}</span>
          </p>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="code">Code à 6 chiffres</Label>
            <Input id="code" name="code" inputMode="numeric" maxLength={6} required placeholder="123456" autoFocus />
          </div>
          {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
          <SubmitButton label="Activer et se connecter" />
        </form>
      ) : null}

      {state.step === "verify" ? (
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="step" value="verify" />
          <input type="hidden" name="email" value={state.email} />
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="code">Code à 6 chiffres</Label>
            <Input id="code" name="code" inputMode="numeric" maxLength={6} required placeholder="123456" autoFocus />
          </div>
          {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
          <SubmitButton label="Se connecter" />
        </form>
      ) : null}
    </GlassPanel>
  );
}
