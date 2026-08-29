"use client";

import * as React from "react";
import { Star } from "lucide-react";

import { fetchTestimonials } from "@/lib/api/testimonials";
import type { Testimonial } from "@/lib/types";
import { UserAvatar } from "@/components/ui/user-avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FadeIn, StaggerGroup } from "@/components/motion/fade-in";

export function TestimonialsSection() {
  const [testimonials, setTestimonials] = React.useState<Testimonial[] | null>(null);

  React.useEffect(() => {
    let active = true;
    fetchTestimonials().then((data) => {
      if (active) setTestimonials(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <FadeIn className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium uppercase tracking-wide text-primary">Ils nous font confiance</p>
        <h2 className="mt-1 text-3xl font-bold tracking-tight">Témoignages</h2>
      </FadeIn>

      <StaggerGroup className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {testimonials === null
          ? Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="p-5">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
                <Skeleton className="mt-4 h-3 w-full" />
                <Skeleton className="mt-2 h-3 w-4/5" />
              </Card>
            ))
          : testimonials.map((t, i) => (
              <FadeIn key={t.id} delay={i * 0.08}>
                <Card className="h-full p-5 shadow-soft">
                  <CardContent className="space-y-4 p-0">
                    <div className="flex items-center gap-3">
                      <UserAvatar userId={t.id} name={t.name} imageUrl={t.imageUrl} />
                      <div>
                        <p className="text-sm font-semibold">{t.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {t.role} · {t.city}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <Star
                          key={starIndex}
                          className={
                            starIndex < t.rating
                              ? "h-3.5 w-3.5 fill-secondary text-secondary"
                              : "h-3.5 w-3.5 text-muted-foreground/30"
                          }
                        />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground">&ldquo;{t.quote}&rdquo;</p>
                  </CardContent>
                </Card>
              </FadeIn>
            ))}
      </StaggerGroup>
    </section>
  );
}
