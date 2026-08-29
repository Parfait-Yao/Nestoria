"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";

import { cn } from "@/lib/utils";

export interface FavoriteButtonProps {
  active?: boolean;
  defaultActive?: boolean;
  onChange?: (active: boolean) => void;
  className?: string;
  "aria-label"?: string;
}

/** Heart toggle with a pop micro-interaction, used on property cards. */
export function FavoriteButton({
  active,
  defaultActive = false,
  onChange,
  className,
  "aria-label": ariaLabel = "Ajouter aux favoris",
}: FavoriteButtonProps) {
  const [internalActive, setInternalActive] = React.useState(defaultActive);
  const isControlled = active !== undefined;
  const isActive = isControlled ? active : internalActive;

  function handleClick() {
    const next = !isActive;
    if (!isControlled) setInternalActive(next);
    onChange?.(next);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isActive}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full",
        "bg-white/70 backdrop-blur-md shadow-soft transition-colors hover:bg-white/90",
        "dark:bg-black/40 dark:hover:bg-black/55",
        className
      )}
    >
      <motion.span
        key={String(isActive)}
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className={cn(isActive && "animate-heart-pop")}
      >
        <Heart
          className={cn(
            "h-4 w-4 transition-colors",
            isActive ? "fill-destructive text-destructive" : "text-neutral-600 dark:text-neutral-300"
          )}
        />
      </motion.span>
    </button>
  );
}
