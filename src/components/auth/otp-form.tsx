"use client";

import * as React from "react";
import { Loader2, MessageSquareText, ShieldCheck } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { requestOtp, AUTH_DEMO_OTP_CODE } from "@/lib/api/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export function OtpForm({ onSuccess }: { onSuccess: () => void }) {
  const { confirmOtp } = useAuth();
  const [step, setStep] = React.useState<"phone" | "code">("phone");
  const [phone, setPhone] = React.useState("");
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");
  const [demoCode, setDemoCode] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleRequestCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { demoCode: sent } = await requestOtp(phone);
      setDemoCode(sent);
      setStep("code");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await confirmOtp(phone, code, name);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Code incorrect.");
    } finally {
      setLoading(false);
    }
  }

  if (step === "phone") {
    return (
      <form onSubmit={handleRequestCode} className="mt-7 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="otp-phone">Numéro de téléphone</Label>
          <Input
            id="otp-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+225 07 00 00 00 00"
            required
          />
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="submit" size="lg" className="w-full shadow-glow" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquareText className="h-4 w-4" />}
          Recevoir le code par SMS
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleVerifyCode} className="mt-7 space-y-4">
      <div className="flex items-start gap-2 rounded-lg border border-info/30 bg-info/10 p-3 text-xs text-info">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Environnement de démonstration — aucun SMS n&apos;est réellement envoyé. Utilisez le code{" "}
          <Badge variant="info" className="mx-0.5">
            {demoCode ?? AUTH_DEMO_OTP_CODE}
          </Badge>
          pour continuer.
        </span>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="otp-name">Nom (si première connexion)</Label>
        <Input id="otp-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Aya Kouassi" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="otp-code">Code reçu par SMS</Label>
        <Input
          id="otp-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="123456"
          inputMode="numeric"
          maxLength={6}
          required
        />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" size="lg" className="w-full shadow-glow" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Vérifier le code
      </Button>
      <button
        type="button"
        onClick={() => setStep("phone")}
        className="w-full text-center text-sm text-muted-foreground hover:text-foreground"
      >
        Changer de numéro
      </button>
    </form>
  );
}
