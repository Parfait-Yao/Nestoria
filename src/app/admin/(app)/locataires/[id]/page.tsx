import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FileText, Trash2 } from "lucide-react";

import { scopedDb } from "@/lib/session";
import { can } from "@/lib/rbac";
import { formatPrice } from "@/lib/format";
import { LABELS } from "@/lib/admin/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LeaseForm } from "@/components/admin/lease-form";
import { DocumentUploadForm } from "@/components/admin/document-upload-form";
import {
  createLeaseAction,
  deleteDocumentAction,
  deleteLocataireAction,
  endLeaseAction,
  updateLocataireAction,
  uploadDocumentAction,
} from "@/app/admin/(app)/locataires/actions";

export const metadata: Metadata = { title: "Fiche locataire — Admin Nestoria" };

const PAYMENT_STATUS_VARIANT = { attendu: "secondary", paye: "success", retard: "destructive" } as const;

export default async function LocataireDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, db } = await scopedDb("locataires:read");
  const locataire = await db.locataire.findUnique({
    where: { id: params.id },
    include: {
      leases: {
        orderBy: { startDate: "desc" },
        include: { property: true, payments: { orderBy: { dueDate: "desc" } } },
      },
      documents: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!locataire) notFound();

  const canWrite = can(session.user.role, "locataires:write");
  const activeLease = locataire.leases.find((l) => l.status === "actif");

  const properties = canWrite && !activeLease
    ? await db.property.findMany({ where: { status: { not: "inactif" } }, select: { id: true, title: true } })
    : [];

  const updateAction = updateLocataireAction.bind(null, locataire.id);
  const deleteAction = deleteLocataireAction.bind(null, locataire.id);
  const newLeaseAction = createLeaseAction.bind(null, locataire.id);
  const uploadAction = uploadDocumentAction.bind(null, locataire.id);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">{locataire.name}</h1>
        {canWrite ? (
          <form action={deleteAction}>
            <Button type="submit" variant="destructive" size="sm">
              <Trash2 className="h-4 w-4" /> Supprimer
            </Button>
          </form>
        ) : null}
      </div>

      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">Informations</CardTitle>
        </CardHeader>
        <CardContent>
          {canWrite ? (
            <form action={updateAction} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name">Nom</Label>
                <Input id="name" name="name" defaultValue={locataire.name} required minLength={2} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="phone">Téléphone</Label>
                <Input id="phone" name="phone" defaultValue={locataire.phone} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" defaultValue={locataire.email ?? ""} />
              </div>
              <div className="sm:col-span-3">
                <Button type="submit" size="sm">
                  Enregistrer
                </Button>
              </div>
            </form>
          ) : (
            <div className="text-sm text-muted-foreground">
              <p>{locataire.phone}</p>
              {locataire.email ? <p>{locataire.email}</p> : null}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">Bail{locataire.leases.length > 1 ? "s" : ""}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          {locataire.leases.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun bail. Associez un bien pour commencer.</p>
          ) : (
            locataire.leases.map((lease) => (
              <div key={lease.id} className="flex flex-col gap-3 rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">{lease.property.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatPrice(lease.rentAmount)} / mois · échéance le {lease.dueDay}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={lease.status === "actif" ? "success" : "secondary"}>
                      {lease.status === "actif" ? "Actif" : "Terminé"}
                    </Badge>
                    {canWrite && lease.status === "actif" ? (
                      <form action={endLeaseAction.bind(null, locataire.id, lease.id)}>
                        <Button type="submit" size="sm" variant="outline">
                          Terminer
                        </Button>
                      </form>
                    ) : null}
                  </div>
                </div>

                {lease.payments.length > 0 ? (
                  <div className="overflow-x-auto rounded-md border border-border">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                        <tr>
                          <th className="px-3 py-2 font-medium">Échéance</th>
                          <th className="px-3 py-2 font-medium">Montant</th>
                          <th className="px-3 py-2 font-medium">Statut</th>
                          <th className="px-3 py-2 font-medium">Payé le</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {lease.payments.map((p) => (
                          <tr key={p.id}>
                            <td className="px-3 py-2">{p.dueDate.toLocaleDateString("fr-FR")}</td>
                            <td className="px-3 py-2">{formatPrice(p.amount)}</td>
                            <td className="px-3 py-2">
                              <Badge variant={PAYMENT_STATUS_VARIANT[p.status]}>{LABELS.paymentStatus[p.status]}</Badge>
                            </td>
                            <td className="px-3 py-2 text-muted-foreground">
                              {p.paidDate ? p.paidDate.toLocaleDateString("fr-FR") : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Aucun paiement enregistré pour ce bail.</p>
                )}
              </div>
            ))
          )}

          {canWrite && !activeLease ? (
            <div className="rounded-lg border border-dashed border-border p-4">
              <p className="mb-3 text-sm font-medium">Associer un bien</p>
              {properties.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucun bien disponible. Créez d’abord un bien.</p>
              ) : (
                <LeaseForm action={newLeaseAction} properties={properties} />
              )}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">Documents</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {locataire.documents.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun document.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {locataire.documents.map((doc) => (
                <li key={doc.id} className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2">
                  <a href={doc.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm hover:underline">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    {doc.name}
                    <Badge variant="outline">{LABELS.documentType[doc.type]}</Badge>
                  </a>
                  {canWrite ? (
                    <form action={deleteDocumentAction.bind(null, locataire.id, doc.id)}>
                      <Button type="submit" variant="ghost" size="icon" aria-label="Supprimer">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </form>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
          {canWrite ? <DocumentUploadForm action={uploadAction} /> : null}
        </CardContent>
      </Card>
    </div>
  );
}
