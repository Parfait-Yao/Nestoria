import { AGENCIES } from "@/lib/data/agencies";
import { FadeIn } from "@/components/motion/fade-in";
import { AgencyFanCarousel } from "@/components/agences/agency-fan-carousel";

export default function AgencesPage() {
  const verifiedCount = AGENCIES.filter((a) => a.verified).length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <FadeIn>
        <h1 className="text-2xl font-bold tracking-tight">Nos agences partenaires</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {AGENCIES.length} agences référencées · {verifiedCount} vérifiées par Nestoria
        </p>
      </FadeIn>

      <FadeIn delay={0.1} className="mt-8">
        <AgencyFanCarousel agencies={AGENCIES} />
      </FadeIn>
    </main>
  );
}
