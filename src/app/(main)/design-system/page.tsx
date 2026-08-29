"use client";

import * as React from "react";
import Link from "next/link";
import { Moon, Sun, Palette as PaletteIcon, ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { useTheme, type ThemePalette } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { GlassPanel } from "@/components/ui/glass-panel";
import { MeshGradient } from "@/components/ui/mesh-gradient";
import { UserAvatar } from "@/components/ui/user-avatar";
import { FavoriteButton } from "@/components/ui/favorite-button";
import { FadeIn, StaggerGroup } from "@/components/motion/fade-in";
import {
  propertyTypeIcons,
  paymentStatusIcons,
  communicationIcons,
  maintenanceIcons,
  documentIcons,
  propertyDetailIcons,
  paymentMethodIcons,
} from "@/lib/icons";

const RAMP_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

// Rendered via inline style (not Tailwind classes): a `bg-${family}-${step}`
// template string is invisible to Tailwind's JIT scanner and would purge silently.
const RAMP_HEX = {
  indigo: { 50: "#f4f4fb", 100: "#eae9f7", 200: "#c9c5f1", 300: "#978df6", 400: "#6759f2", 500: "#4F3FF0", 600: "#2411de", 700: "#1e0eb8", 800: "#180c97", 900: "#180e76", 950: "#110b46" },
  terracotta: { 50: "#faf6f5", 100: "#f5edeb", 200: "#ebd3cb", 300: "#e7af9c", 400: "#dd8a6f", 500: "#d36846", 600: "#C1522E", 700: "#a14426", 800: "#84381f", 900: "#682f1d", 950: "#3e1e13" },
  sable: { 50: "#faf8f5", 100: "#f5f0eb", 200: "#eaddcc", 300: "#e6c59e", 400: "#D9A86C", 500: "#d09349", 600: "#be7f31", 700: "#9e6929", 800: "#825622", 900: "#66461e", 950: "#3d2b14" },
  amber: { 50: "#fbf8f4", 100: "#f7f1e8", 200: "#f2e0c5", 300: "#f7cd8c", 400: "#f4b658", 500: "#F2A93B", 600: "#e18d0f", 700: "#bb750c", 800: "#99600a", 900: "#784d0d", 950: "#472f0a" },
  teal: { 50: "#f4fafa", 100: "#eaf6f4", 200: "#c8eeea", 300: "#95efe4", 400: "#64e7d8", 500: "#38e1cc", 600: "#20d0bb", 700: "#1aad9b", 800: "#168e7f", 900: "#12766A", 950: "#0f423c" },
  neutral: { 50: "#f8f7f7", 100: "#f1f0ef", 200: "#dedcd9", 300: "#c6c3bd", 400: "#aca79f", 500: "#948e84", 600: "#8A8378", 700: "#6b655c", 800: "#57534c", 900: "#47433e", 950: "#2c2926" },
} satisfies Record<string, Record<(typeof RAMP_STEPS)[number], string>>;

const RAMPS: { label: string; family: keyof typeof RAMP_HEX }[] = [
  { label: "Indigo (primaire A)", family: "indigo" },
  { label: "Terracotta (primaire B)", family: "terracotta" },
  { label: "Sable / Or (accent B)", family: "sable" },
  { label: "Amber (CTA — variante A)", family: "amber" },
  { label: "Teal (CTA — variante B)", family: "teal" },
  { label: "Neutre chaud", family: "neutral" },
];

const ICON_GROUPS: { title: string; icons: Record<string, React.ComponentType<{ className?: string }>> }[] = [
  { title: "Biens", icons: propertyTypeIcons },
  { title: "Statuts de paiement", icons: paymentStatusIcons },
  { title: "Messagerie & notifications", icons: communicationIcons },
  { title: "Tickets de maintenance", icons: maintenanceIcons },
  { title: "Documents", icons: documentIcons },
  { title: "Fiche bien (visiteur)", icons: propertyDetailIcons },
  { title: "Paiement & Mobile Money", icons: paymentMethodIcons },
];

const SAMPLE_USERS = [
  { id: "usr_001", name: "Aya Kouassi" },
  { id: "usr_002", name: "Moussa Diabaté" },
  { id: "usr_003", name: "Fatou Bamba" },
  { id: "usr_004", name: "Kouadio Yao" },
  { id: "usr_005", name: "Awa Traoré" },
  { id: "usr_006", name: "Ibrahim Coulibaly" },
  { id: "usr_007", name: "Nadège Kacou" },
  { id: "usr_008", name: "Serge N'Guessan" },
  { id: "usr_009", name: "Mariam Ouattara" },
  { id: "usr_010", name: "Yves Assi" },
];

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <FadeIn>
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {children}
      </section>
    </FadeIn>
  );
}

function ColorRamp({ family, label }: { label: string; family: keyof typeof RAMP_HEX }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <div className="flex overflow-hidden rounded-lg border">
        {RAMP_STEPS.map((step) => (
          <div
            key={step}
            style={{ backgroundColor: RAMP_HEX[family][step] }}
            className="flex h-14 flex-1 items-end justify-center pb-1"
            title={`${family}-${step}`}
          >
            <span
              className={cn(
                "text-[10px] font-medium",
                step >= 500 ? "text-white/80" : "text-black/50"
              )}
            >
              {step}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TokenSwatch({ name, className }: { name: string; className: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className={cn("h-10 w-10 shrink-0 rounded-lg border shadow-soft", className)} />
      <span className="text-sm text-muted-foreground">{name}</span>
    </div>
  );
}

export default function DesignSystemPage() {
  const { mode, palette, toggleMode, setPalette } = useTheme();
  const [loading] = React.useState(true);

  return (
    <main className="mx-auto max-w-6xl space-y-16 px-6 pb-24 pt-10">
      {/* ---- Header + switchers ---- */}
      <div className="sticky top-4 z-50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Design system — Nestoria</h1>
          <p className="text-sm text-muted-foreground">
            Variante active : <span className="font-medium text-foreground">{palette}</span> ·
            Mode : <span className="font-medium text-foreground">{mode}</span>
          </p>
        </div>
        <GlassPanel intensity="strong" className="flex items-center gap-2 p-2">
          <div className="flex overflow-hidden rounded-full border">
            {(["indigo", "terracotta"] as ThemePalette[]).map((p) => (
              <button
                key={p}
                onClick={() => setPalette(p)}
                className={cn(
                  "px-3 py-1.5 text-sm font-medium transition-colors",
                  palette === p ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                )}
              >
                {p === "indigo" ? "Indigo Profond" : "Terracotta Sable"}
              </button>
            ))}
          </div>
          <Button variant="outline" size="icon" onClick={toggleMode} aria-label="Changer de mode">
            {mode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </GlassPanel>
      </div>

      {/* ---- Hero mock: mesh gradient + floating glass search ---- */}
      <Section
        title="Hero & glassmorphism"
        description="Fond mesh-gradient (couleurs liées à la variante active) + carte de recherche flottante en verre dépoli."
      >
        <div className="relative isolate flex min-h-[360px] items-center justify-center overflow-hidden rounded-3xl border">
          <MeshGradient />
          <GlassPanel intensity="default" className="mx-6 flex w-full max-w-xl flex-col gap-3 p-5 sm:flex-row sm:items-center">
            <div className="flex-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Trouvez votre bien idéal
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm">
                <PaletteIcon className="h-4 w-4 text-primary" />
                Abidjan, Cocody — Villa 4 pièces, budget 800k FCFA
              </p>
            </div>
            <Button className="shadow-glow">Rechercher</Button>
          </GlassPanel>
        </div>

        <StaggerGroup className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <FadeIn key={i} delay={i * 0.08}>
              <Card className="overflow-hidden">
                <div className="relative h-32 bg-gradient-to-br from-primary/25 to-secondary/25">
                  <FavoriteButton className="absolute right-2 top-2" />
                </div>
                <CardHeader className="p-4">
                  <CardTitle className="text-base">Résidence Les Palmiers {i}</CardTitle>
                  <CardDescription>Cocody, Abidjan — 3 chambres</CardDescription>
                </CardHeader>
                <CardFooter className="p-4 pt-0">
                  <Badge variant="secondary">450 000 FCFA / mois</Badge>
                </CardFooter>
              </Card>
            </FadeIn>
          ))}
        </StaggerGroup>
      </Section>

      <Separator />

      {/* ---- Colors ---- */}
      <Section
        title="Couleurs sémantiques actives"
        description="Ces jetons changent automatiquement selon la variante et le mode choisis."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <TokenSwatch name="primary" className="bg-primary" />
          <TokenSwatch name="secondary (CTA)" className="bg-secondary" />
          <TokenSwatch name="background" className="bg-background" />
          <TokenSwatch name="card" className="bg-card" />
          <TokenSwatch name="muted" className="bg-muted" />
          <TokenSwatch name="accent" className="bg-accent" />
          <TokenSwatch name="border" className="bg-border" />
          <TokenSwatch name="ring" className="bg-ring" />
        </div>
      </Section>

      <Section title="Statuts" description="Palette de statut, indépendante de la variante primaire choisie.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <TokenSwatch name="success" className="bg-success" />
          <TokenSwatch name="warning" className="bg-warning" />
          <TokenSwatch name="info" className="bg-info" />
          <TokenSwatch name="destructive" className="bg-destructive" />
        </div>
      </Section>

      <Section
        title="Dégradés de marque"
        description="Deux variantes proposées pour la couleur primaire : Indigo Profond vs Terracotta Sable — bascule via le switch en haut de page."
      >
        <div className="space-y-6">
          {RAMPS.map((r) => (
            <ColorRamp key={r.family} {...r} />
          ))}
        </div>
      </Section>

      <Separator />

      {/* ---- Avatars ---- */}
      <Section
        title="Avatars utilisateurs"
        description="8 couleurs déterministes, assignées par hash de l'identifiant utilisateur — un même utilisateur garde toujours la même couleur."
      >
        <div className="flex flex-wrap gap-6">
          {SAMPLE_USERS.map((u) => (
            <div key={u.id} className="flex flex-col items-center gap-2">
              <UserAvatar userId={u.id} name={u.name} />
              <span className="max-w-[6rem] truncate text-center text-xs text-muted-foreground">
                {u.name}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <UserAvatar userId="usr_001" name="Aya Kouassi" size="sm" />
          <UserAvatar userId="usr_001" name="Aya Kouassi" size="default" />
          <UserAvatar userId="usr_001" name="Aya Kouassi" size="lg" />
        </div>
      </Section>

      <Separator />

      {/* ---- Icons ---- */}
      <Section title="Icônes (Lucide)" description="Un set cohérent par domaine métier.">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ICON_GROUPS.map((group) => (
            <Card key={group.title}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">{group.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-4">
                {Object.entries(group.icons).map(([name, Icon]) => (
                  <div key={name} className="flex flex-col items-center gap-1">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                      <Icon className="h-5 w-5 text-foreground" />
                    </div>
                    <span className="text-[10px] text-muted-foreground">{name}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Separator />

      {/* ---- Buttons ---- */}
      <Section title="Boutons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
          <Button variant="destructive">Destructive</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Icône">
            <PaletteIcon className="h-4 w-4" />
          </Button>
        </div>
      </Section>

      {/* ---- Badges ---- */}
      <Section title="Badges">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Impayé</Badge>
          <Badge variant="success">Payé</Badge>
          <Badge variant="warning">En attente</Badge>
          <Badge variant="info">Nouveau</Badge>
        </div>
      </Section>

      <Separator />

      {/* ---- Glass panels ---- */}
      <Section title="GlassPanel" description="Trois intensités, à utiliser sur un fond texturé ou en dégradé.">
        <div className="relative grid gap-4 overflow-hidden rounded-3xl border p-6 sm:grid-cols-3">
          <MeshGradient className="opacity-70" />
          {(["subtle", "default", "strong"] as const).map((intensity) => (
            <GlassPanel key={intensity} intensity={intensity} className="relative p-5">
              <p className="text-sm font-medium capitalize">{intensity}</p>
              <p className="mt-1 text-xs text-muted-foreground">backdrop-blur-xl</p>
            </GlassPanel>
          ))}
        </div>
      </Section>

      <Separator />

      {/* ---- Skeletons ---- */}
      <Section title="Skeleton loaders" description="Pulse + effet de balayage (shimmer) pendant le chargement.">
        <Card className="max-w-sm overflow-hidden">
          {loading ? (
            <>
              <Skeleton className="h-32 w-full rounded-none" />
              <CardContent className="space-y-3 p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
              </CardContent>
            </>
          ) : null}
        </Card>
      </Section>

      <Separator />

      {/* ---- Shadows ---- */}
      <Section title="Ombres">
        <div className="grid gap-6 sm:grid-cols-4">
          <div className="rounded-xl bg-card p-6 text-center text-xs shadow-soft">shadow-soft</div>
          <div className="rounded-xl bg-card p-6 text-center text-xs shadow-soft-lg">shadow-soft-lg</div>
          <div className="rounded-xl bg-card p-6 text-center text-xs shadow-glass">shadow-glass</div>
          <div className="rounded-xl bg-card p-6 text-center text-xs shadow-glow">shadow-glow</div>
        </div>
      </Section>

      <Separator />

      <Section
        title="Transitions de page"
        description="Chaque changement de route est animé via src/app/template.tsx (fondu + glissement)."
      >
        <Button asChild variant="outline">
          <Link href="/">
            Voir la transition en naviguant vers l&apos;accueil
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </Section>
    </main>
  );
}
