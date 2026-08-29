"use client";

import { motion } from "framer-motion";
import { Search, Sparkles, KeyRound } from "lucide-react";

import { FadeIn, StaggerGroup } from "@/components/motion/fade-in";

const STEPS = [
  {
    icon: Search,
    title: "Cherchez ou décrivez votre besoin",
    description: "Filtrez par ville, budget et type de bien, ou décrivez simplement ce que vous cherchez à l'assistant IA.",
  },
  {
    icon: Sparkles,
    title: "Comparez et contactez l'agence",
    description: "Nestoria compare les annonces de toutes les agences actives et vous met en relation directement.",
  },
  {
    icon: KeyRound,
    title: "Visitez et emménagez",
    description: "Visitez, signez et installez-vous — toutes les agences partenaires sont vérifiées par Nestoria.",
  },
];

export function HowItWorks() {
  return (
    <section className="border-y bg-muted/40">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Simple et rapide</p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight">Comment ça marche</h2>
        </FadeIn>

        <div className="relative mt-12">
          <div className="absolute left-[16.6%] right-[16.6%] top-[27px] hidden h-px bg-border lg:block" />
          <motion.div
            className="absolute left-[16.6%] right-[16.6%] top-[27px] hidden h-px origin-left bg-primary lg:block"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          />

          <StaggerGroup className="grid gap-6 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <FadeIn key={step.title} delay={i * 0.15} className="relative text-center sm:text-left">
                <div className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-full border-4 border-muted/40 bg-primary text-primary-foreground shadow-glow sm:mx-0">
                  <step.icon className="h-5 w-5" />
                </div>
                <p className="mt-4 text-xs font-semibold text-muted-foreground">Étape {i + 1}</p>
                <h3 className="mt-1 font-semibold leading-snug">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.description}</p>
              </FadeIn>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
