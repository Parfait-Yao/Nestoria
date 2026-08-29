import type { Metadata } from "next";

import { scopedDb } from "@/lib/session";
import { can } from "@/lib/rbac";
import { TicketCreateDialog } from "@/components/admin/ticket-create-dialog";
import { TicketsBrowser } from "@/components/admin/tickets-browser";

export const metadata: Metadata = { title: "Signalements — Admin Nestoria" };

export default async function TicketsPage() {
  const { session, db } = await scopedDb("tickets:read");
  const canWrite = can(session.user.role, "tickets:write");

  const [tickets, resolvedCount, properties, locatairesRaw] = await Promise.all([
    db.ticket.findMany({
      where: { status: { not: "resolu" } },
      orderBy: { createdAt: "desc" },
      include: { property: true, locataire: true },
    }),
    db.ticket.count({ where: { status: "resolu" } }),
    canWrite ? db.property.findMany({ select: { id: true, title: true } }) : Promise.resolve([]),
    canWrite
      ? db.locataire.findMany({
          select: {
            id: true,
            name: true,
            leases: {
              where: { status: "actif" },
              take: 1,
              select: {
                property: {
                  select: {
                    id: true,
                    title: true,
                    neighborhood: true,
                    city: true,
                    price: true,
                    rooms: true,
                    surface: true,
                    photos: { take: 1, orderBy: { position: "asc" }, select: { url: true } },
                  },
                },
              },
            },
          },
        })
      : Promise.resolve([]),
  ]);

  const locataires = locatairesRaw.map((l) => {
    const property = l.leases[0]?.property;
    return {
      id: l.id,
      name: l.name,
      property: property
        ? {
            id: property.id,
            title: property.title,
            neighborhood: property.neighborhood,
            city: property.city,
            price: property.price,
            rooms: property.rooms,
            surface: property.surface,
            photoUrl: property.photos[0]?.url ?? null,
          }
        : null,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Signalements</h1>
          <p className="text-sm text-muted-foreground">
            {tickets.length} signalement(s) à traiter
            {resolvedCount > 0 ? ` · ${resolvedCount} résolu(s)` : ""}.
          </p>
        </div>
        {canWrite ? <TicketCreateDialog properties={properties} locataires={locataires} /> : null}
      </div>

      <TicketsBrowser
        canWrite={canWrite}
        tickets={tickets.map((t) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          category: t.category,
          priority: t.priority,
          status: t.status,
          aiSuggested: Boolean(t.aiSuggestedPriority),
          propertyTitle: t.property.title,
          locataireName: t.locataire?.name ?? null,
        }))}
      />
    </div>
  );
}
