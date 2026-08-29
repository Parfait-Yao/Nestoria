"use client";

import * as React from "react";
import Link from "next/link";
import { Home, Phone, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/ui/user-avatar";
import { SpecInline } from "@/components/admin/spec-chip";

export interface BrowserLocataire {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  propertyTitle: string | null;
  hasActiveLease: boolean;
}

export function LocatairesBrowser({ locataires }: { locataires: BrowserLocataire[] }) {
  const [query, setQuery] = React.useState("");

  const filtered = locataires.filter((l) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return l.name.toLowerCase().includes(q) || l.phone.includes(q) || (l.propertyTitle ?? "").toLowerCase().includes(q);
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un locataire..."
          className="rounded-full border-border/70 bg-card pl-10 shadow-soft"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="p-4 text-center text-sm text-muted-foreground">Aucun résultat.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((locataire) => (
            <Link
              key={locataire.id}
              href={`/admin/locataires/${locataire.id}`}
              className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-soft-lg"
            >
              <UserAvatar userId={locataire.id} name={locataire.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{locataire.name}</p>
                <SpecInline icon={Phone}>{locataire.phone}</SpecInline>
                <p className="mt-1 flex items-center gap-1.5">
                  {locataire.propertyTitle ? (
                    <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                      <Home className="h-3 w-3 shrink-0" /> {locataire.propertyTitle}
                    </span>
                  ) : null}
                </p>
              </div>
              <Badge variant={locataire.hasActiveLease ? "success" : "secondary"} className="shrink-0 rounded-full text-[10px]">
                {locataire.hasActiveLease ? "Bail actif" : "Sans bail"}
              </Badge>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
