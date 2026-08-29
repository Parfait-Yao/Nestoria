import type { Metadata } from "next";
import { Users } from "lucide-react";

import { scopedDb } from "@/lib/session";
import { can } from "@/lib/rbac";
import { Card, CardContent } from "@/components/ui/card";
import { LocataireCreateDialog } from "@/components/admin/locataire-create-dialog";
import { LocatairesBrowser } from "@/components/admin/locataires-browser";

export const metadata: Metadata = { title: "Locataires — Admin Nestoria" };

export default async function LocatairesPage() {
  const { session, db } = await scopedDb("locataires:read");
  const canWrite = can(session.user.role, "locataires:write");

  const [locataires, availableProperties] = await Promise.all([
    db.locataire.findMany({
      orderBy: { createdAt: "desc" },
      include: { leases: { where: { status: "actif" }, include: { property: true } } },
    }),
    canWrite
      ? db.property.findMany({ where: { status: "actif" }, select: { id: true, title: true, price: true } })
      : Promise.resolve([]),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Locataires</h1>
          <p className="text-sm text-muted-foreground">{locataires.length} locataire(s).</p>
        </div>
        {canWrite ? <LocataireCreateDialog properties={availableProperties} /> : null}
      </div>

      {locataires.length === 0 ? (
        <Card className="rounded-2xl border-border/70 shadow-soft">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
            <Users className="h-8 w-8" />
            <p>Aucun locataire pour l’instant.</p>
          </CardContent>
        </Card>
      ) : (
        <LocatairesBrowser
          locataires={locataires.map((l) => ({
            id: l.id,
            name: l.name,
            phone: l.phone,
            email: l.email,
            propertyTitle: l.leases[0]?.property.title ?? null,
            hasActiveLease: l.leases.length > 0,
          }))}
        />
      )}
    </div>
  );
}
