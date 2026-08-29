import Image from "next/image";
import { Maximize2, Star } from "lucide-react";

import { MORE_THAN_PROPERTY_PHOTO } from "@/lib/data/photos";
import { FadeIn, StaggerGroup } from "@/components/motion/fade-in";

const POINTS = [
  {
    title: "Large sélection de biens",
    description: "Des studios cosy aux villas de luxe, il y en a pour tous les styles de vie.",
  },
  {
    title: "Agences vérifiées",
    description: "Notre équipe s'assure que chaque agence répond à nos critères de confiance.",
  },
  {
    title: "Processus transparent",
    description: "Aucun frais caché ni surprise. Nous vous accompagnons à chaque étape.",
  },
];

export function MoreThanProperty() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <div className="grid items-center gap-16 lg:grid-cols-2">
        <FadeIn className="relative">
          <div className="absolute -left-6 -top-6 h-24 w-24 rounded-full bg-primary/15 blur-xl" />
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-soft-lg">
            <Image
              src={MORE_THAN_PROPERTY_PHOTO}
              alt="Intérieur moderne et lumineux"
              fill
              sizes="(min-width: 1024px) 500px, 100vw"
              className="object-cover"
            />
          </div>

          <div className="absolute -bottom-6 left-6 max-w-[220px] rounded-2xl bg-background p-4 shadow-soft-lg">
            <div className="flex gap-0.5 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </div>
            <p className="mt-2 text-sm font-medium text-foreground">
              &ldquo;La meilleure agence avec qui nous ayons travaillé.&rdquo;
            </p>
            <p className="mt-1 text-xs text-muted-foreground">— Famille Kouassi</p>
          </div>

          <div className="absolute -bottom-5 -right-5 flex h-16 w-16 items-center justify-center rounded-full bg-muted/70 backdrop-blur">
            <Maximize2 className="h-5 w-5 text-muted-foreground" />
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Pourquoi nous choisir</p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight">Pourquoi choisir Nestoria ?</h2>
          <StaggerGroup className="mt-8 space-y-6">
            {POINTS.map((point, i) => (
              <FadeIn key={point.title} delay={i * 0.08} y={10} className="flex items-start gap-4">
                <span className="mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold text-foreground">{point.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{point.description}</p>
                </div>
              </FadeIn>
            ))}
          </StaggerGroup>
        </FadeIn>
      </div>
    </section>
  );
}
