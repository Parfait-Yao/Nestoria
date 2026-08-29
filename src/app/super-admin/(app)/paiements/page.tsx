import type { Metadata } from "next";
import { BellRing, Wallet } from "lucide-react";

import { requireSuperAdminSession } from "@/lib/super-admin/session";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { sendUpcomingExpiryRemindersAction } from "./actions";

export const metadata: Metadata = { title: "Paiements — Super admin Nestoria" };

const PAYMENT_STATUS_VARIANT = { recu: "success", echoue: "destructive" } as const;

export default async function SuperAdminPaiementsPage() {
  await requireSuperAdminSession();

  const now = new Date();
  const soon = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const [payments, upcoming, reminders] = await Promise.all([
    prisma.platformPayment.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { agency: { select: { name: true } } },
    }),
    prisma.agencySubscription.findMany({
      where: { currentPeriodEnd: { gte: now, lte: soon }, status: { in: ["actif", "essai"] } },
      orderBy: { currentPeriodEnd: "asc" },
      include: { agency: { select: { name: true } } },
    }),
    prisma.platformPaymentReminder.findMany({
      orderBy: { sentAt: "desc" },
      take: 10,
      include: { agencySubscription: { include: { agency: { select: { name: true } } } } },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold">Paiements plateforme</h1>
        <p className="text-sm text-muted-foreground">Abonnements SaaS des agences — vue consolidée.</p>
      </div>

      {payments.length === 0 ? (
        <Card className="rounded-2xl border-border/70 shadow-soft">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
            <Wallet className="h-8 w-8" />
            <p>Aucun paiement reçu pour l&apos;instant.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border/70 shadow-soft">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Agence</th>
                <th className="px-4 py-3 font-medium">Montant</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium">Référence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {payments.map((p) => (
                <tr key={p.id} className="align-middle hover:bg-accent/50">
                  <td className="px-4 py-3 font-medium">{p.agency.name}</td>
                  <td className="px-4 py-3">{formatPrice(p.amount)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{(p.paidAt ?? p.createdAt).toLocaleDateString("fr-FR")}</td>
                  <td className="px-4 py-3">
                    <Badge variant={PAYMENT_STATUS_VARIANT[p.status]}>{p.status === "recu" ? "Reçu" : "Échoué"}</Badge>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.externalReference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Échéances à venir (14 jours)</CardTitle>
          <form action={sendUpcomingExpiryRemindersAction}>
            <Button type="submit" variant="outline">
              <BellRing className="h-4 w-4" /> Envoyer les relances
            </Button>
          </form>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune échéance dans les 14 prochains jours.</p>
          ) : (
            <ul className="flex flex-col gap-2 text-sm">
              {upcoming.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 border-b border-border pb-2 last:border-0 last:pb-0">
                  <span>{s.agency.name}</span>
                  <span className="text-muted-foreground">{s.currentPeriodEnd?.toLocaleDateString("fr-FR")}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">Historique des relances</CardTitle>
        </CardHeader>
        <CardContent>
          {reminders.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune relance envoyée.</p>
          ) : (
            <ul className="flex flex-col gap-2 text-sm">
              {reminders.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 border-b border-border pb-2 last:border-0 last:pb-0">
                  <span>{r.agencySubscription.agency.name}</span>
                  <span className="text-muted-foreground">{r.sentAt.toLocaleDateString("fr-FR")}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
