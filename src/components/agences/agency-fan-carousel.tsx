"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, ChevronLeft, ChevronRight, MapPin, Phone } from "lucide-react";

import type { Agency } from "@/lib/types";
import { getAvatarBgClass, getInitials, AVATAR_TEXT_CLASS } from "@/lib/avatar-color";
import { getAgencyPhoto } from "@/lib/data/photos";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/** Shortest signed distance from `active` to `index` on a circular track of `length` items. */
function ringOffset(index: number, active: number, length: number) {
  let offset = index - active;
  if (offset > length / 2) offset -= length;
  if (offset < -length / 2) offset += length;
  return offset;
}

export function AgencyFanCarousel({ agencies }: { agencies: Agency[] }) {
  const length = agencies.length;
  const [active, setActive] = React.useState(0);
  const [width, setWidth] = React.useState(1200);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const goTo = React.useCallback(
    (index: number) => setActive(((index % length) + length) % length),
    [length]
  );
  const next = React.useCallback(() => goTo(active + 1), [active, goTo]);
  const prev = React.useCallback(() => goTo(active - 1), [active, goTo]);

  React.useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") prev();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const cardWidth = Math.min(320, Math.max(190, width * 0.34));
  const cardHeight = cardWidth * 1.32;
  const spacing = cardWidth * 0.56;
  const stageHeight = cardHeight + 90;

  const activeAgency = agencies[active];

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        className="relative w-full overflow-visible"
        style={{ height: stageHeight }}
      >
        {agencies.map((agency, index) => {
          const offset = ringOffset(index, active, length);
          const abs = Math.abs(offset);
          const dir = Math.sign(offset);
          const isActive = offset === 0;
          const visible = abs <= 3;

          const x = dir * spacing * abs;
          const y = abs * (cardHeight * 0.055);
          const rotate = dir * Math.min(abs * 11, 30);
          const scale = Math.max(0.58, 1 - abs * 0.15);
          const opacity = visible ? Math.max(0.32, 1 - abs * 0.24) : 0;

          return (
            <motion.button
              key={agency.id}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Afficher ${agency.name}`}
              aria-current={isActive}
              className={cn(
                "absolute left-1/2 top-1/2 overflow-hidden rounded-[28px] text-left shadow-xl ring-1 ring-black/10",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info",
                isActive ? "cursor-default" : "cursor-pointer"
              )}
              style={{
                width: cardWidth,
                height: cardHeight,
                marginLeft: -cardWidth / 2,
                marginTop: -cardHeight / 2,
                zIndex: 50 - abs * 10,
                pointerEvents: visible ? "auto" : "none",
              }}
              animate={{ x, y, rotate, scale, opacity }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
            >
              <div className="relative flex h-full w-full flex-col justify-end bg-muted">
                <Image
                  src={getAgencyPhoto(index)}
                  alt={`Locaux de ${agency.name}`}
                  fill
                  sizes="320px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/5" />
                <div className="relative z-10 flex items-center gap-2.5 p-4">
                  <span
                    className={cn(
                      "flex h-9 w-9 flex-none items-center justify-center rounded-full text-xs font-bold ring-2 ring-white/50",
                      getAvatarBgClass(agency.id),
                      AVATAR_TEXT_CLASS
                    )}
                  >
                    {getInitials(agency.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 truncate text-sm font-bold text-white">
                      <span className="truncate">{agency.name}</span>
                      {agency.verified ? (
                        <BadgeCheck className="h-3.5 w-3.5 flex-none text-info" aria-label="Agence vérifiée" />
                      ) : null}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-white/75">
                      <MapPin className="h-3 w-3 flex-none" />
                      {agency.city}
                    </p>
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}

        <button
          type="button"
          onClick={prev}
          aria-label="Agence précédente"
          className="absolute left-3 top-1/2 z-[60] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/80 text-foreground shadow-md ring-1 ring-border backdrop-blur transition hover:bg-background sm:left-8"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Agence suivante"
          className="absolute right-3 top-1/2 z-[60] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/80 text-foreground shadow-md ring-1 ring-border backdrop-blur transition hover:bg-background sm:right-8"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-5 flex items-center justify-center gap-1.5">
        {agencies.map((agency, index) => (
          <button
            key={agency.id}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Aller à ${agency.name}`}
            aria-current={index === active}
            className={cn(
              "h-1.5 rounded-full transition-all",
              index === active ? "w-6 bg-foreground" : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
            )}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeAgency.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-6 flex max-w-md flex-col items-center gap-3 text-center"
        >
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {activeAgency.verified ? <Badge variant="secondary">Vérifiée</Badge> : null}
            <Badge variant="outline">{activeAgency.listingsCount} bien(s) publié(s)</Badge>
          </div>

          <div className="space-y-1 text-sm text-muted-foreground">
            <p>{activeAgency.responseTime}</p>
            <p className="flex items-center justify-center gap-1.5">
              <Phone className="h-3.5 w-3.5" />
              {activeAgency.phone}
            </p>
          </div>

          <Button asChild variant="outline" className="mt-1">
            <Link href={`/listings?city=${encodeURIComponent(activeAgency.city)}`}>Voir ses biens</Link>
          </Button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
