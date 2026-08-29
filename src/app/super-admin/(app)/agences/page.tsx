import type { Metadata } from "next";
import Link from "next/link";
import { Building2 } from "lucide-react";

import { requireSuperAdminSession } from "@/lib/super-admin/session";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Agences — Super admin Nestoria" };

const STATUS_LABEL = { essai: "Essai", actif: "Actif", impaye: "Impayé", suspendu: "Suspendu", aucun: "Aucun abonnement" } as const;
const STATUS_VARIANT = {
  essai: "info",
  actif: "success",
  impaye: "warning",
  suspendu: "destructive",
  aucun: "secondary",
} as const;

export default async function SuperAdminAgencesPage() {
  await requireSuperAdminSession();

  const agencies = await prisma.agency.findMany({
    orderBy: { createdAt: "desc" },
    include: { subscription: { include: { plan: true } } },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold">Agences</h1>
        <p className="text-sm text-muted-foreground">Toutes les agences inscrites sur Nestoria.</p>
      </div>

      {agencies.length === 0 ? (
        <Card className="rounded-2xl border-border/70 shadow-soft">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
            <Building2 className="h-8 w-8" />
            <p>Aucune agence pour l&apos;instant.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border/70 shadow-soft">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Agence</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium">Plan</th>
                <th className="px-4 py-3 font-medium">Dernier paiement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {agencies.map((agency) => {
                const status = agency.subscription?.status ?? "aucun";
                return (
                  <tr key={agency.id} className="align-middle hover:bg-accent/50">
                    <td className="px-4 py-3">
                      <Link href={`/super-admin/agences/${agency.id}`} className="font-medium hover:underline">
                        {agency.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">{agency.city ?? "—"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_VARIANT[status]}>{STATUS_LABEL[status]}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {agency.subscription?.plan ? `${agency.subscription.plan.name} · ${formatPrice(agency.subscription.plan.priceFcfa)}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {agency.subscription?.lastPaymentAt ? agency.subscription.lastPaymentAt.toLocaleDateString("fr-FR") : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
