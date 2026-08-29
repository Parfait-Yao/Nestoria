"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { fetchFeaturedListings } from "@/lib/api/listings";
import type { Listing } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/property/property-card";
import { PropertyCardSkeleton } from "@/components/property/property-card-skeleton";
import { FadeIn, StaggerGroup } from "@/components/motion/fade-in";

export function FeaturedListings() {
  const [listings, setListings] = React.useState<Listing[] | null>(null);

  React.useEffect(() => {
    let active = true;
    fetchFeaturedListings(6).then((data) => {
      if (active) setListings(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <FadeIn className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Sélection du moment</p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight">Biens vedettes</h2>
        </div>
        <Button asChild variant="outline">
          <Link href="/listings">
            Voir tous les biens
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </FadeIn>

      <StaggerGroup className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {listings === null
          ? Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)
          : listings.map((listing, i) => (
              <FadeIn key={listing.id} delay={i * 0.06}>
                <PropertyCard listing={listing} />
              </FadeIn>
            ))}
      </StaggerGroup>
    </section>
  );
}
