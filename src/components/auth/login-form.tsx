"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, MessageSquareText } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { OtpForm } from "@/components/auth/otp-form";
import { GoogleIcon, FacebookIcon } from "@/components/auth/brand-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [mode, setMode] = React.useState<"password" | "otp">("password");
  const [identifier, setIdentifier] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [remember, setRemember] = React.useState(true);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function goNext() {
    const next = searchParams.get("next");
    router.push(next && next.startsWith("/") ? next : "/");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(identifier, password);
      goNext();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  if (mode === "otp") {
    return (
      <div>
        <Header title="Connexion par code SMS" subtitle="Recevez un code de vérification par SMS." />
        <OtpForm onSuccess={goNext} />
        <button
          type="button"
          onClick={() => setMode("password")}
          className="mt-5 w-full text-center text-sm text-muted-foreground hover:text-foreground"
        >
          Revenir à la connexion par email
        </button>
      </div>
    );
  }

  return (
    <div>
      <Header title="Bon retour sur Nestoria !" subtitle="Connectez-vous à votre compte." />

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="login-email">Votre email</Label>
          <Input
            id="login-email"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="vous@exemple.com"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="login-password">Mot de passe</Label>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-muted-foreground">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-input accent-primary"
            />
            Se souvenir de moi
          </label>
          <button type="button" className="font-medium text-primary hover:underline">
            Mot de passe oublié ?
          </button>
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button type="submit" size="lg" className="w-full shadow-glow" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Se connecter
        </Button>
      </form>

      <div className="mt-6 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        Connexion rapide
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" className="gap-2">
          <GoogleIcon className="h-4 w-4" /> Google
        </Button>
        <Button type="button" variant="outline" className="gap-2">
          <FacebookIcon className="h-4 w-4" /> Facebook
        </Button>
      </div>

      <button
        type="button"
        onClick={() => setMode("otp")}
        className="mt-4 flex w-full items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <MessageSquareText className="h-3.5 w-3.5" /> Se connecter avec un code SMS
      </button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-medium text-primary hover:underline">
          Créer un compte
        </Link>
      </p>
    </div>
  );
}

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}
