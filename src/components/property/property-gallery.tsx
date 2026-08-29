"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import type { PropertyType } from "@/lib/types";
import { PropertyImage } from "@/components/property/property-image";
import { Button } from "@/components/ui/button";

export function PropertyGallery({
  type,
  seed,
  photoCount = 5,
  className,
}: {
  type: PropertyType;
  seed: number;
  photoCount?: number;
  className?: string;
}) {
  const [active, setActive] = React.useState(0);
  const photos = React.useMemo(() => Array.from({ length: photoCount }, (_, i) => i), [photoCount]);

  function go(delta: number) {
    setActive((current) => (current + delta + photos.length) % photos.length);
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="relative h-72 overflow-hidden rounded-2xl sm:h-96">
        <PropertyImage type={type} seed={seed} variant={active} className="h-full w-full" iconClassName="h-24 w-24" />
        <Button
          type="button"
          size="icon"
          variant="secondary"
          className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full shadow-soft"
          onClick={() => go(-1)}
          aria-label="Photo précédente"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="secondary"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full shadow-soft"
          onClick={() => go(1)}
          aria-label="Photo suivante"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <div className="absolute bottom-3 right-3 rounded-full bg-black/50 px-2.5 py-1 text-xs font-medium text-white">
          {active + 1} / {photos.length}
        </div>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {photos.map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            className={cn(
              "h-16 overflow-hidden rounded-lg ring-2 ring-transparent transition-all sm:h-20",
              active === i && "ring-primary"
            )}
          >
            <PropertyImage type={type} seed={seed} variant={i} className="h-full w-full" iconClassName="h-8 w-8" />
          </button>
        ))}
      </div>
    </div>
  );
}
