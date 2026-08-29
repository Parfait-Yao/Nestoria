"use client";

import * as React from "react";
import { AlertTriangle, Droplets, Home, Search, Sparkles, User, Wrench, Zap } from "lucide-react";

import { LABELS, TICKET_STATUS, type TICKET_PRIORITY } from "@/lib/admin/constants";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SpecInline } from "@/components/admin/spec-chip";
import { TicketControls } from "@/components/admin/ticket-controls";

const PRIORITY_VARIANT = { basse: "secondary", moyenne: "warning", haute: "destructive" } as const;
const CATEGORY_ICON = { plomberie: Droplets, electricite: Zap, autre: Wrench } as const;
const CATEGORY_TONE = {
  plomberie: "bg-info/12 text-info",
  electricite: "bg-warning/12 text-warning",
  autre: "bg-muted text-muted-foreground",
} as const;

export interface BrowserTicket {
  id: string;
  title: string;
  description: string;
  category: keyof typeof CATEGORY_ICON;
  priority: (typeof TICKET_PRIORITY)[number];
  status: (typeof TICKET_STATUS)[number];
  aiSuggested: boolean;
  propertyTitle: string;
  locataireName: string | null;
}

const FILTERS = ["tous", "nouveau", "en_cours"] as const;
type Filter = (typeof FILTERS)[number];

export function TicketsBrowser({ tickets, canWrite }: { tickets: BrowserTicket[]; canWrite: boolean }) {
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("tous");

  const filtered = tickets.filter((t) => {
    if (filter !== "tous" && t.status !== filter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      t.title.toLowerCase().includes(q) ||
      t.propertyTitle.toLowerCase().includes(q) ||
      (t.locataireName ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un signalement..."
            className="rounded-full border-border/70 bg-card pl-10 shadow-soft"
          />
        </div>
        <div className="flex items-center gap-1 rounded-full border border-border/70 bg-card p-1 shadow-soft">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {f === "tous" ? "Tous" : LABELS.ticketStatus[f]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="rounded-2xl border-border/70 shadow-soft">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
            <Wrench className="h-8 w-8" />
            <p>Aucun signalement à traiter.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((ticket) => {
            const CategoryIcon = CATEGORY_ICON[ticket.category];
            return (
              <Card key={ticket.id} className="rounded-2xl border-border/70 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-soft-lg">
                <CardContent className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", CATEGORY_TONE[ticket.category])}>
                        <CategoryIcon className="h-4 w-4" />
                      </span>
                      <Badge variant="outline" className="rounded-full text-[10px] font-medium">
                        {LABELS.ticketStatus[ticket.status]}
                      </Badge>
                    </div>
                    <Badge variant={PRIORITY_VARIANT[ticket.priority]} className="shrink-0 gap-1 rounded-full text-[10px]">
                      {ticket.priority === "haute" ? <AlertTriangle className="h-3 w-3" /> : null}
                      {LABELS.ticketPriority[ticket.priority]}
                    </Badge>
                  </div>

                  <div>
                    <p className="text-sm font-semibold leading-snug">{ticket.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{ticket.description}</p>
                  </div>

                  {ticket.aiSuggested ? (
                    <Badge variant="outline" className="w-fit gap-1 rounded-full border-primary/30 text-[10px] text-primary">
                      <Sparkles className="h-3 w-3" /> Suggéré par l&apos;IA
                    </Badge>
                  ) : null}

                  <div className="flex flex-col gap-1 border-t border-border/70 pt-2.5">
                    <SpecInline icon={Home}>{ticket.propertyTitle}</SpecInline>
                    {ticket.locataireName ? <SpecInline icon={User}>{ticket.locataireName}</SpecInline> : null}
                  </div>

                  {canWrite ? <TicketControls ticketId={ticket.id} status={ticket.status} priority={ticket.priority} /> : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
