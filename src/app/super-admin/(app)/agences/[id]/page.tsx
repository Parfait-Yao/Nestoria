import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, PauseCircle } from "lucide-react";

import { requireSuperAdminSession } from "@/lib/super-admin/session";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SupportAccessPanel } from "@/components/super-admin/support-access-panel";
import { activateAgencyAction, suspendAgencyAction } from "./actions";

export const metadata: Metadata = { title: "Détail agence — Super admin Nestoria" };

const STATUS_LABEL = { essai: "Essai", actif: "Actif", impaye: "Impayé", suspendu: "Suspendu" } as const;
const STATUS_VARIANT = { essai: "info", actif: "success", impaye: "warning", suspendu: "destructive" } as const;
const PAYMENT_STATUS_VARIANT = { recu: "success", echoue: "destructive" } as const;

export default async function SuperAdminAgencyDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  await requireSuperAdminSession();

  const agency = await prisma.agency.findUnique({
    where: { id: params.id },
    include: {
      subscription: {
        include: {
          plan: true,
          payments: { orderBy: { createdAt: "desc" }, take: 20 },
        },
      },
    },
  });
  if (!agency) notFound();

  const subscription = agency.subscription;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold">{agency.name}</h1>
        <p className="text-sm text-muted-foreground">{agency.city ?? "—"} · Inscrite le {agency.createdAt.toLocaleDateString("fr-FR")}</p>
      </div>

      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Abonnement</CardTitle>
          {subscription ? <Badge variant={STATUS_VARIANT[subscription.status]}>{STATUS_LABEL[subscription.status]}</Badge> : null}
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {subscription ? (
            <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Plan</p>
                <p className="font-medium">{subscription.plan ? `${subscription.plan.name} · ${formatPrice(subscription.plan.priceFcfa)}` : "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Dernier paiement</p>
                <p className="font-medium">{subscription.lastPaymentAt?.toLocaleDateString("fr-FR") ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Période en cours jusqu&apos;au</p>
                <p className="font-medium">{subscription.currentPeriodEnd?.toLocaleDateString("fr-FR") ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Fin de délai de grâce</p>
                <p className="font-medium">{subscription.graceEndsAt?.toLocaleDateString("fr-FR") ?? "—"}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Aucun abonnement enregistré pour cette agence.</p>
          )}

          {subscription?.manualOverrideReason ? (
            <p className="text-xs text-muted-foreground">
              Dernière action manuelle par {subscription.manualOverrideBy} le {subscription.manualOverrideAt?.toLocaleDateString("fr-FR")} —{" "}
              {subscription.manualOverrideReason}
            </p>
          ) : null}

          {subscription ? (
            <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <form action={activateAgencyAction} className="flex flex-col gap-2">
                <input type="hidden" name="tenantId" value={agency.id} />
                <Label htmlFor="activate-reason" className="text-xs">
                  Motif (optionnel)
                </Label>
                <Textarea id="activate-reason" name="reason" rows={2} placeholder="Ex : paiement reçu hors webhook, régularisation manuelle…" />
                <Button type="submit" variant="outline" className="w-fit">
                  <CheckCircle2 className="h-4 w-4" /> Activer manuellement
                </Button>
              </form>
              <form action={suspendAgencyAction} className="flex flex-col gap-2">
                <input type="hidden" name="tenantId" value={agency.id} />
                <Label htmlFor="suspend-reason" className="text-xs">
                  Motif (optionnel)
                </Label>
                <Textarea id="suspend-reason" name="reason" rows={2} placeholder="Ex : fraude suspectée, demande de l'agence…" />
                <Button type="submit" variant="outline" className="w-fit border-destructive/40 text-destructive hover:bg-destructive/10">
                  <PauseCircle className="h-4 w-4" /> Suspendre l&apos;accès
                </Button>
              </form>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">Historique de paiement</CardTitle>
        </CardHeader>
        <CardContent>
          {!subscription?.payments.length ? (
            <p className="text-sm text-muted-foreground">Aucun paiement reçu.</p>
          ) : (
            <ul className="flex flex-col gap-2 text-sm">
              {subscription.payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 border-b border-border pb-2 last:border-0 last:pb-0">
                  <span>{formatPrice(p.amount)}</span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    {p.paidAt?.toLocaleDateString("fr-FR") ?? p.createdAt.toLocaleDateString("fr-FR")}
                    <Badge variant={PAYMENT_STATUS_VARIANT[p.status]}>{p.status === "recu" ? "Reçu" : "Échoué"}</Badge>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <SupportAccessPanel tenantId={agency.id} />
    </div>
  );
}
