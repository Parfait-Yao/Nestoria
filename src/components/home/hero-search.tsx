"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Typewriter from "typewriter-effect";
import { Search, Users } from "lucide-react";

import { formatPrice } from "@/lib/format";
import { ALL_CITIES, neighborhoodsForCity, nearestCity, isWithinCotedIvoire } from "@/lib/data/locations";
import { AGENCIES } from "@/lib/data/agencies";
import { LISTINGS } from "@/lib/data/listings";
import { HERO_PHOTO } from "@/lib/data/photos";
import type { PropertyType } from "@/lib/types";
import { GlassPanel } from "@/components/ui/glass-panel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FadeIn } from "@/components/motion/fade-in";

const TYPE_OPTIONS: { value: PropertyType; label: string }[] = [
  { value: "appartement", label: "Appartement" },
  { value: "maison", label: "Maison / Villa" },
  { value: "terrain", label: "Terrain" },
  { value: "bureau", label: "Bureau" },
];

const MIN_BUDGET = 50_000;
const MAX_BUDGET = 1_500_000;

const TITLE_TEXT = "Trouvez votre prochain chez-vous en Côte d'Ivoire";
const TITLE_HTML =
  'Trouvez votre prochain chez-vous en <span class="bg-gradient-to-r from-secondary via-sable-400 to-terracotta-500 bg-clip-text text-transparent">Côte d\'Ivoire</span>';

const SUBTITLE_TEXT =
  "Comparez en un seul endroit les biens de toutes les agences vérifiées du pays — location, vente, appartements, villas, terrains et bureaux.";
const SUBTITLE_HTML =
  'Comparez en un seul endroit les biens de toutes les agences vérifiées du pays — ' +
  '<span class="text-avatar-5 font-semibold">location</span>, ' +
  '<span class="text-avatar-2 font-semibold">vente</span>, ' +
  '<span class="text-avatar-6 font-semibold">appartements</span>, ' +
  '<span class="text-avatar-7 font-semibold">villas</span>, ' +
  '<span class="text-avatar-3 font-semibold">terrains</span> et ' +
  '<span class="text-avatar-1 font-semibold">bureaux</span>.';

export function HeroSearch() {
  const router = useRouter();
  const [city, setCity] = React.useState<string>("all");
  const [neighborhood, setNeighborhood] = React.useState<string>("all");
  const [type, setType] = React.useState<string>("all");
  const [budget, setBudget] = React.useState<number[]>([500_000]);
  const [titleDone, setTitleDone] = React.useState(false);
  const cityTouched = React.useRef(false);

  React.useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (cityTouched.current) return;
        const { latitude, longitude } = position.coords;
        if (!isWithinCotedIvoire(latitude, longitude)) return;
        setCity(nearestCity(latitude, longitude));
      },
      () => {},
      { timeout: 8000 }
    );
  }, []);

  const neighborhoodOptions = React.useMemo(
    () => (city === "all" ? [] : neighborhoodsForCity(city)),
    [city]
  );

  function handleCityChange(value: string) {
    cityTouched.current = true;
    setCity(value);
    setNeighborhood("all");
  }

  function handleSearch() {
    const params = new URLSearchParams();
    if (city !== "all") params.set("city", city);
    if (neighborhood !== "all") params.set("neighborhood", neighborhood);
    if (type !== "all") params.set("type", type);
    if (budget[0] < MAX_BUDGET) params.set("maxPrice", String(budget[0]));
    router.push(`/listings${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 h-[640px] sm:h-[720px]">
        <Image
          src={HERO_PHOTO}
          alt="Villa moderne avec piscine"
          fill
          priority
          sizes="100vw"
          className="object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-background/70" />
      </div>

      <div className="relative flex min-h-[640px] flex-col justify-center gap-10 py-16 sm:min-h-[720px] sm:gap-12 sm:py-20">
        <FadeIn delay={0.05} className="absolute right-4 top-4 z-10 sm:right-8 sm:top-8">
          <div className="flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-3.5 py-2 text-white backdrop-blur-xl">
            <Users className="h-3.5 w-3.5" />
            <span className="text-xs font-medium">
              {AGENCIES.length} agences · {LISTINGS.length} biens actifs
            </span>
          </div>
        </FadeIn>

        <div className="mx-auto max-w-4xl px-6 text-center text-white">
          <FadeIn>
            <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
              Trouvez, visitez, emménagez
            </span>
          </FadeIn>
          <FadeIn delay={0.05}>
            <h1 className="mt-6 text-balance text-4xl font-bold tracking-tight drop-shadow-sm sm:text-5xl md:text-6xl">
              <span className="sr-only">{TITLE_TEXT}</span>
              <span aria-hidden="true">
                <Typewriter
                  component="span"
                  options={{ delay: 30, cursor: "|" }}
                  onInit={(typewriter) => {
                    typewriter
                      .typeString(TITLE_HTML)
                      .callFunction(() => setTitleDone(true))
                      .start();
                  }}
                />
              </span>
            </h1>
          </FadeIn>
          <FadeIn delay={0.1}>
            <p className="mx-auto mt-4 max-w-2xl text-balance text-white/85 sm:text-lg">
              <span className="sr-only">{SUBTITLE_TEXT}</span>
              {titleDone ? (
                <span aria-hidden="true">
                  <Typewriter
                    component="span"
                    options={{ delay: 10, cursor: "|" }}
                    onInit={(typewriter) => {
                      typewriter.typeString(SUBTITLE_HTML).start();
                    }}
                  />
                </span>
              ) : null}
            </p>
          </FadeIn>
        </div>

        <FadeIn delay={0.15} className="relative z-10 mx-auto w-full max-w-5xl px-4">
        <GlassPanel
          intensity="default"
          className="grid gap-6 p-6 sm:grid-cols-2 sm:gap-5 sm:p-7 md:grid-cols-3 xl:grid-cols-[minmax(140px,1fr)_minmax(140px,1fr)_minmax(140px,1fr)_minmax(200px,1.3fr)_auto] xl:items-end"
        >
          <div className="space-y-2 text-left">
            <Label>Localisation</Label>
            <Select value={city} onValueChange={handleCityChange}>
              <SelectTrigger className="bg-background/70">
                <SelectValue placeholder="Toutes les villes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les villes</SelectItem>
                {ALL_CITIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 text-left">
            <Label>Quartier / commune</Label>
            <Select value={neighborhood} onValueChange={setNeighborhood} disabled={city === "all"}>
              <SelectTrigger className="bg-background/70">
                <SelectValue placeholder="Tous les quartiers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les quartiers</SelectItem>
                {neighborhoodOptions.map((n) => (
                  <SelectItem key={n} value={n}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 text-left">
            <Label>Type de bien</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="bg-background/70">
                <SelectValue placeholder="Tous les types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                {TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 text-left sm:col-span-2 md:col-span-2 xl:col-span-1">
            <div className="flex items-baseline justify-between gap-2">
              <Label className="whitespace-nowrap">Budget max</Label>
              <span className="whitespace-nowrap text-sm font-semibold text-foreground">
                {budget[0] >= MAX_BUDGET ? "Illimité" : formatPrice(budget[0])}
              </span>
            </div>
            <Slider
              value={budget}
              onValueChange={setBudget}
              min={MIN_BUDGET}
              max={MAX_BUDGET}
              step={25_000}
              className="py-2"
            />
          </div>

          <Button size="lg" className="shadow-glow sm:col-span-2 md:col-span-1 xl:mt-0" onClick={handleSearch}>
            <Search className="h-4 w-4" />
            Rechercher
          </Button>
        </GlassPanel>
        </FadeIn>
      </div>
    </section>
  );
}
