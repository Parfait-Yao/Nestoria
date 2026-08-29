import { ShieldCheck, LockKeyhole, Headset, BadgePercent } from "lucide-react";

import { FadeIn, StaggerGroup } from "@/components/motion/fade-in";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Biens vérifiés",
    description: "Chaque annonce est validée par l'agence propriétaire avant publication.",
    pastille: "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300",
  },
  {
    icon: LockKeyhole,
    title: "Sécurisé",
    description: "Vos échanges et vos données restent protégés à chaque étape.",
    pastille: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300",
  },
  {
    icon: Headset,
    title: "Support 24/7",
    description: "Une équipe disponible à tout moment pour vous accompagner.",
    pastille: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  },
  {
    icon: BadgePercent,
    title: "Meilleur prix",
    description: "Comparez toutes les agences actives pour le meilleur tarif du marché.",
    pastille: "bg-terracotta-100 text-terracotta-700 dark:bg-terracotta-500/15 dark:text-terracotta-300",
  },
];

export function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <StaggerGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature, i) => (
          <FadeIn key={feature.title} delay={i * 0.06} className="rounded-2xl border bg-card p-6 shadow-soft">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${feature.pastille}`}>
              <feature.icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold">{feature.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{feature.description}</p>
          </FadeIn>
        ))}
      </StaggerGroup>
    </section>
  );
}
