import type { Metadata } from "next";
import { RefreshCw, Wallet } from "lucide-react";

import { scopedDb } from "@/lib/session";
import { can } from "@/lib/rbac";
import { formatPrice } from "@/lib/format";
import { LABELS } from "@/lib/admin/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MarkPaidDialog, ReceiptLink, ReminderButtons } from "@/components/admin/payment-actions";
import { generateMonthlyPaymentsAction } from "@/app/admin/(app)/paiements/actions";

export const metadata: Metadata = { title: "Paiements — Admin Nestoria" };

const STATUS_VARIANT = { attendu: "secondary", paye: "success", retard: "destructive" } as const;
const REMINDER_STATUS_VARIANT = { envoye: "success", echec: "destructive" } as const;

export default async function PaiementsPage() {
  const { session, db } = await scopedDb("paiements:read");
  const canWrite = can(session.user.role, "paiements:write");

  const [payments, reminders] = await Promise.all([
    db.payment.findMany({
      orderBy: { dueDate: "desc" },
      include: { lease: { include: { locataire: true, property: true } } },
    }),
    db.reminder.findMany({
      orderBy: { sentAt: "desc" },
      take: 10,
      include: { payment: { include: { lease: { include: { locataire: true } } } } },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Paiements</h1>
          <p className="text-sm text-muted-foreground">Suivi des loyers, quittances et relances.</p>
        </div>
        {canWrite ? (
          <form action={generateMonthlyPaymentsAction}>
            <Button type="submit" variant="outline">
              <RefreshCw className="h-4 w-4" /> Générer les échéances du mois
            </Button>
          </form>
        ) : null}
      </div>

      {payments.length === 0 ? (
        <Card className="rounded-2xl border-border/70 shadow-soft">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
            <Wallet className="h-8 w-8" />
            <p>Aucun paiement pour l’instant.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border/70 shadow-soft">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Locataire</th>
                <th className="px-4 py-3 font-medium">Bien</th>
                <th className="px-4 py-3 font-medium">Échéance</th>
                <th className="px-4 py-3 font-medium">Montant</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                {canWrite ? <th className="px-4 py-3 font-medium">Actions</th> : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {payments.map((payment) => (
                <tr key={payment.id} className="align-middle hover:bg-accent/50">
                  <td className="px-4 py-3 font-medium">{payment.lease.locataire.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{payment.lease.property.title}</td>
                  <td className="px-4 py-3">{payment.dueDate.toLocaleDateString("fr-FR")}</td>
                  <td className="px-4 py-3">{formatPrice(payment.amount)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_VARIANT[payment.status]}>{LABELS.paymentStatus[payment.status]}</Badge>
                  </td>
                  {canWrite ? (
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {payment.status === "paye" ? (
                          <ReceiptLink paymentId={payment.id} />
                        ) : (
                          <>
                            <MarkPaidDialog paymentId={payment.id} />
                            <ReminderButtons paymentId={payment.id} />
                          </>
                        )}
                      </div>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
                  <span>
                    {r.payment.lease.locataire.name} · {LABELS.reminderChannel[r.channel]}
                  </span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    {r.sentAt.toLocaleDateString("fr-FR")}
                    <Badge variant={REMINDER_STATUS_VARIANT[r.status]}>{r.status === "envoye" ? "Envoyée" : "Échec"}</Badge>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
