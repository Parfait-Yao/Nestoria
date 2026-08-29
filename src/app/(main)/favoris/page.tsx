"use client";

import * as React from "react";
import Link from "next/link";
import { HeartOff } from "lucide-react";

import { useFavorites } from "@/components/providers/favorites-provider";
import { fetchListingsByIds } from "@/lib/api/listings";
import type { Listing } from "@/lib/types";
import { PropertyCard } from "@/components/property/property-card";
import { PropertyCardSkeleton } from "@/components/property/property-card-skeleton";
import { Button } from "@/components/ui/button";
import { FadeIn, StaggerGroup } from "@/components/motion/fade-in";

export default function FavorisPage() {
  const { ids, ready } = useFavorites();
  const [listings, setListings] = React.useState<Listing[] | null>(null);

  React.useEffect(() => {
    if (!ready) return;
    let active = true;
    setListings(null);
    fetchListingsByIds(ids).then((data) => {
      if (active) setListings(data);
    });
    return () => {
      active = false;
    };
  }, [ids, ready]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <FadeIn>
        <h1 className="text-2xl font-bold tracking-tight">Mes favoris</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {listings === null ? "Chargement…" : `${listings.length} bien(s) sauvegardé(s)`}
        </p>
      </FadeIn>

      {listings === null ? (
        <StaggerGroup className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <PropertyCardSkeleton key={i} />
          ))}
        </StaggerGroup>
      ) : listings.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-dashed p-16 text-center">
          <HeartOff className="h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-medium">Aucun favori pour le moment</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Parcourez les biens et cliquez sur le cœur pour les retrouver ici, même sans être connecté. Connectez-vous
            pour les conserver sur tous vos appareils.
          </p>
          <Button asChild className="mt-4">
            <Link href="/listings">Explorer les biens</Link>
          </Button>
        </div>
      ) : (
        <StaggerGroup className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing, i) => (
            <FadeIn key={listing.id} delay={i * 0.05}>
              <PropertyCard listing={listing} />
            </FadeIn>
          ))}
        </StaggerGroup>
      )}
    </main>
  );
}
