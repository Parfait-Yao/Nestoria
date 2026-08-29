"use client";

import * as React from "react";
import {
  Building,
  Gem,
  Home,
  LandPlot,
  MapPin,
  Mic,
  Plus,
  Send,
  Sparkles,
  Wallet,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { delay } from "@/lib/api/delay";
import { runAssistantSearch, type MatchedListing } from "@/lib/search-assistant";
import { GlassPanel } from "@/components/ui/glass-panel";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PropertyCard } from "@/components/property/property-card";
import { RelevanceBadge } from "@/components/property/relevance-badge";
import { FadeIn, StaggerGroup } from "@/components/motion/fade-in";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text?: string;
  chips?: string[];
  matches?: MatchedListing[];
}

const SUGGESTION_CARDS = [
  {
    icon: Home,
    title: "Trouver un logement",
    description: "Décrivez vos critères, je filtre les meilleurs biens pour vous.",
    prompt: "Un 3 pièces à Cocody, budget 300 000 FCFA, proche d'une école",
    pastille: "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300",
  },
  {
    icon: Gem,
    title: "Bien de prestige",
    description: "Villas, piscines, biens haut de gamme sur mesure.",
    prompt: "Villa meublée avec piscine à la Riviera",
    pastille: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  },
  {
    icon: LandPlot,
    title: "Investir dans un terrain",
    description: "Trouvez des parcelles à vendre dans la zone de votre choix.",
    prompt: "Terrain à vendre à Grand-Bassam",
    pastille: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300",
  },
  {
    icon: Building,
    title: "Espace professionnel",
    description: "Bureaux et locaux commerciaux adaptés à votre activité.",
    prompt: "Bureau climatisé au Plateau, budget 500k",
    pastille: "bg-terracotta-100 text-terracotta-700 dark:bg-terracotta-500/15 dark:text-terracotta-300",
  },
];

const QUICK_FILLS = [
  { icon: MapPin, label: "Localisation", snippet: "à Cocody" },
  { icon: Wallet, label: "Budget", snippet: "budget 300 000 FCFA" },
  { icon: Home, label: "Type de bien", snippet: "un appartement" },
];

function createId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function AssistantPage() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "intro",
      role: "assistant",
      text:
        "Bonjour ! Décrivez le bien que vous cherchez, par exemple « un 3 pièces à Cocody, budget 300 000 FCFA, proche d'une école », et je vous proposerai les biens les plus pertinents parmi toutes les agences partenaires.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [thinking, setThinking] = React.useState(false);
  const bottomRef = React.useRef<HTMLDivElement>(null);
  const isEmptyState = messages.length <= 1 && !thinking;

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  async function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;

    setMessages((prev) => [...prev, { id: createId(), role: "user", text: trimmed }]);
    setInput("");
    setThinking(true);

    const result = await delay(runAssistantSearch(trimmed), 900);
    setThinking(false);

    setMessages((prev) => [
      ...prev,
      {
        id: createId(),
        role: "assistant",
        text:
          result.matches.length > 0
            ? `Voici ${result.matches.length} bien(s) qui correspondent à votre recherche, classés par pertinence.`
            : "Je n'ai pas trouvé de bien correspondant précisément à ces critères. Essayez d'élargir votre budget ou votre zone de recherche.",
        chips: result.summary,
        matches: result.matches,
      },
    ]);
  }

  function insertSnippet(snippet: string) {
    setInput((prev) => (prev.trim() ? `${prev.trim()} ${snippet}` : snippet));
  }

  if (isEmptyState) {
    return (
      <main className="mx-auto flex min-h-[calc(100vh-6.5rem)] max-w-3xl flex-col items-center justify-center px-4 py-12 text-center sm:px-6">
        <FadeIn className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-primary/30 blur-2xl" />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-primary-foreground shadow-glow">
            <Sparkles className="h-7 w-7" />
          </span>
        </FadeIn>

        <FadeIn delay={0.05} className="mt-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1.5 text-sm text-muted-foreground shadow-soft">
            👋 Bonjour, je suis l&apos;assistant Nestoria
          </span>
        </FadeIn>

        <FadeIn delay={0.1}>
          <h1 className="mt-5 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            Décrivez votre bien idéal,
            <br /> je m&apos;occupe du reste !
          </h1>
        </FadeIn>

        <FadeIn delay={0.15} className="mt-8 w-full">
          <GlassPanel intensity="default" className="p-3 shadow-soft-lg sm:p-4">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(input);
                }
              }}
              placeholder="Ex : un 3 pièces à Cocody, budget 300 000 FCFA, proche d'une école…"
              rows={2}
              className="resize-none border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => setInput("")}
                  aria-label="Nouvelle recherche"
                >
                  <Plus className="h-4 w-4" />
                </Button>
                {QUICK_FILLS.map((qf) => (
                  <button
                    key={qf.label}
                    type="button"
                    onClick={() => insertSnippet(qf.snippet)}
                    className="flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                  >
                    <qf.icon className="h-3.5 w-3.5" />
                    {qf.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full text-muted-foreground"
                  disabled
                  title="Recherche vocale — bientôt disponible"
                  aria-label="Recherche vocale (bientôt disponible)"
                >
                  <Mic className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  className="h-9 w-9 shrink-0 rounded-full shadow-glow"
                  onClick={() => handleSend(input)}
                  aria-label="Envoyer"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </GlassPanel>
        </FadeIn>

        <StaggerGroup className="mt-10 grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUGGESTION_CARDS.map((card, i) => (
            <FadeIn key={card.title} delay={i * 0.06}>
              <button
                type="button"
                onClick={() => handleSend(card.prompt)}
                className="flex h-full w-full flex-col items-start gap-3 rounded-2xl border bg-card p-4 text-left shadow-soft transition-shadow hover:shadow-soft-lg"
              >
                <span className={cn("flex h-9 w-9 items-center justify-center rounded-lg", card.pastille)}>
                  <card.icon className="h-4.5 w-4.5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{card.title}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{card.description}</span>
                </span>
              </button>
            </FadeIn>
          ))}
        </StaggerGroup>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <FadeIn className="mb-6 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Sparkles className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Assistant de recherche IA</h1>
          <p className="text-sm text-muted-foreground">Décrivez votre besoin en langage naturel</p>
        </div>
      </FadeIn>

      <div className="space-y-5">
        {messages.map((message) => (
          <ChatBubble key={message.id} message={message} />
        ))}
        {thinking ? <ThinkingBubble /> : null}
        <div ref={bottomRef} />
      </div>

      <GlassPanel intensity="default" className="sticky bottom-4 z-10 mt-6 flex items-end gap-2 p-2">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend(input);
            }
          }}
          placeholder="Ex : un 3 pièces à Cocody, budget 300 000 FCFA, proche d'une école…"
          rows={1}
          className="min-h-[2.5rem] resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
        />
        <Button
          size="icon"
          className="shrink-0 shadow-glow"
          onClick={() => handleSend(input)}
          disabled={thinking}
          aria-label="Envoyer"
        >
          <Send className="h-4 w-4" />
        </Button>
      </GlassPanel>
    </main>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  return (
    <FadeIn className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div className={cn("max-w-[85%] space-y-3", isUser && "flex flex-col items-end")}>
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5 text-sm",
            isUser ? "bg-primary text-primary-foreground" : "border bg-card"
          )}
        >
          {message.text}
        </div>
        {message.chips && message.chips.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {message.chips.map((chip) => (
              <Badge key={chip} variant="outline">
                {chip}
              </Badge>
            ))}
          </div>
        ) : null}
        {message.matches && message.matches.length > 0 ? (
          <StaggerGroup className="grid gap-4 sm:grid-cols-2">
            {message.matches.map(({ listing, score }) => (
              <FadeIn key={listing.id}>
                <PropertyCard listing={listing} relevanceSlot={<RelevanceBadge score={score} />} />
              </FadeIn>
            ))}
          </StaggerGroup>
        ) : null}
      </div>
    </FadeIn>
  );
}

function ThinkingBubble() {
  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] space-y-2 rounded-2xl border bg-card px-4 py-3">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 animate-pulse" /> Analyse de votre demande…
        </p>
        <Skeleton className="h-3 w-40" />
      </div>
    </div>
  );
}
