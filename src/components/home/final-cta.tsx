import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { FINAL_CTA_PHOTO } from "@/lib/data/photos";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/motion/fade-in";

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24">
      <FadeIn className="relative isolate overflow-hidden rounded-3xl px-6 py-16 text-center sm:px-16">
        <Image
          src={FINAL_CTA_PHOTO}
          alt=""
          fill
          sizes="(min-width: 1024px) 1152px, 100vw"
          className="absolute inset-0 -z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-black/85 via-primary/70 to-black/80" />
        <h2 className="text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Pas le temps de chercher ? Laissez l&apos;assistant IA le faire pour vous.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-balance text-white/80">
          Décrivez votre bien idéal en langage naturel et recevez instantanément une sélection classée par
          pertinence, toutes agences confondues.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="shadow-glow">
            <Link href="/assistant">
              <Sparkles className="h-4 w-4" />
              Essayer l&apos;assistant IA
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white">
            <Link href="/listings">
              Explorer tous les biens
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </FadeIn>
    </section>
  );
}
