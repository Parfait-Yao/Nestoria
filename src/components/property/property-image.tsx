"use client";

import * as React from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";
import { propertyTypeIcons } from "@/lib/icons";
import { getPropertyThumb } from "@/lib/data/photos";
import type { PropertyType } from "@/lib/types";

// Gradient shown behind the photo while it loads (and as a graceful
// fallback if the remote image ever fails), built from the brand ramps
// in tailwind.config.ts so it stays on-system.
const GRADIENTS = [
  "from-indigo-200 via-indigo-300/70 to-indigo-500/50",
  "from-terracotta-200 via-terracotta-300/70 to-terracotta-500/50",
  "from-sable-200 via-sable-300/70 to-sable-500/50",
  "from-amber-200 via-amber-300/70 to-amber-500/50",
  "from-teal-200 via-teal-300/70 to-teal-500/50",
  "from-indigo-200 via-terracotta-200/70 to-terracotta-400/50",
  "from-teal-200 via-indigo-200/70 to-indigo-400/50",
  "from-amber-200 via-sable-200/70 to-sable-400/50",
];

export interface PropertyImageProps {
  type: PropertyType;
  seed: number;
  variant?: number;
  className?: string;
  iconClassName?: string;
  sizes?: string;
  priority?: boolean;
}

export function PropertyImage({ type, seed, variant = 0, className, iconClassName, sizes, priority }: PropertyImageProps) {
  const Icon = propertyTypeIcons[type];
  const gradient = GRADIENTS[(seed + variant) % GRADIENTS.length];
  const [errored, setErrored] = React.useState(false);
  const src = getPropertyThumb(type, seed, variant);

  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden bg-gradient-to-br", gradient, className)}>
      {!errored ? (
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes ?? "(min-width: 1024px) 400px, 100vw"}
          className="object-cover"
          priority={priority}
          onError={() => setErrored(true)}
        />
      ) : (
        <Icon
          className={cn("h-16 w-16 text-white/60 dark:text-white/35", iconClassName)}
          strokeWidth={1.1}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/15 to-transparent" />
    </div>
  );
}
