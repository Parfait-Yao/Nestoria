"use client";

import { Heart } from "lucide-react";

import { cn } from "@/lib/utils";
import { useFavorites } from "@/components/providers/favorites-provider";
import { Button } from "@/components/ui/button";

export function FavoriteToggle({ listingId, className }: { listingId: string; className?: string }) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(listingId);

  return (
    <Button
      variant="outline"
      size="lg"
      className={cn("w-full", active && "border-destructive text-destructive hover:text-destructive", className)}
      onClick={() => toggle(listingId)}
    >
      <Heart className={cn("h-4 w-4", active && "fill-destructive")} />
      {active ? "Dans vos favoris" : "Ajouter aux favoris"}
    </Button>
  );
}
