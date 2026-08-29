import type { Metadata } from "next";
import Link from "next/link";
import { Home, Plus } from "lucide-react";

import { scopedDb } from "@/lib/session";
import { can } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BiensBrowser } from "@/components/admin/biens-browser";

export const metadata: Metadata = { title: "Biens — Admin Nestoria" };

export default async function BiensPage() {
  const { session, db } = await scopedDb("biens:read");
  const properties = await db.property.findMany({
    orderBy: { createdAt: "desc" },
    include: { photos: { orderBy: { position: "asc" }, take: 1 } },
  });
  const canWrite = can(session.user.role, "biens:write");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Biens</h1>
          <p className="text-sm text-muted-foreground">{properties.length} bien(s) enregistré(s).</p>
        </div>
        {canWrite ? (
          <Button asChild className="rounded-full shadow-glow">
            <Link href="/admin/biens/nouveau">
              <Plus className="h-4 w-4" /> Nouveau bien
            </Link>
          </Button>
        ) : null}
      </div>

      {properties.length === 0 ? (
        <Card className="rounded-2xl border-border/70 shadow-soft">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
            <Home className="h-8 w-8" />
            <p>Aucun bien pour l’instant.</p>
          </CardContent>
        </Card>
      ) : (
        <BiensBrowser
          properties={properties.map((property) => ({
            id: property.id,
            title: property.title,
            type: property.type,
            transactionType: property.transactionType,
            status: property.status,
            city: property.city,
            neighborhood: property.neighborhood,
            price: property.price,
            rooms: property.rooms,
            surface: property.surface,
            lat: property.lat,
            lng: property.lng,
            photoUrl: property.photos[0]?.url ?? null,
          }))}
        />
      )}
    </div>
  );
}
