import Link from "next/link";
import { ArrowUpRight, Building2, Mail, MapPin, Phone } from "lucide-react";

import { ALL_CITIES } from "@/lib/data/locations";
import { Button } from "@/components/ui/button";

const EXPLORE_LINKS = [
  { href: "/listings", label: "Tous les biens" },
  { href: "/assistant", label: "Assistant IA" },
  { href: "/favoris", label: "Mes favoris" },
  { href: "/inscription", label: "Créer un compte" },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-24 border-t bg-muted/40">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      <div className="mx-auto max-w-6xl px-6 pb-10 pt-16 sm:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1.1fr] lg:gap-8">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-primary-foreground shadow-glow">
                <Building2 className="h-4.5 w-4.5" />
              </span>
              <span className="text-[15px]">Nestoria</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              La plateforme qui rassemble les meilleures agences immobilières vérifiées de Côte d&apos;Ivoire.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold">Explorer</p>
            <nav className="flex flex-col gap-2.5 text-sm">
              {EXPLORE_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="text-muted-foreground transition-colors hover:text-foreground">
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold">Villes populaires</p>
            <nav className="flex flex-col gap-2.5 text-sm">
              {ALL_CITIES.slice(0, 6).map((city) => (
                <Link
                  key={city}
                  href={`/listings?city=${encodeURIComponent(city)}`}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {city}
                </Link>
              ))}
            </nav>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold">Vous êtes une agence ?</p>
            <p className="text-sm text-muted-foreground">
              Publiez vos biens et gérez vos locataires depuis un seul tableau de bord.
            </p>
            <Button asChild size="sm" className="shadow-glow">
              <Link href="/inscription">
                Rejoindre Nestoria
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
            <div className="space-y-2.5 pt-2 text-sm text-muted-foreground">
              <a href="mailto:contact@nestoria.ci" className="flex items-center gap-2 transition-colors hover:text-foreground">
                <Mail className="h-3.5 w-3.5 shrink-0" /> contact@nestoria.ci
              </a>
              <a href="tel:+2250102030405" className="flex items-center gap-2 transition-colors hover:text-foreground">
                <Phone className="h-3.5 w-3.5 shrink-0" /> +225 01 02 03 04 05
              </a>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0" /> Abidjan, Côte d&apos;Ivoire
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Nestoria — Plateforme de gestion immobilière multi-agences.</p>
          <p>Fait avec ♥ en Côte d&apos;Ivoire</p>
        </div>
      </div>
    </footer>
  );
}
