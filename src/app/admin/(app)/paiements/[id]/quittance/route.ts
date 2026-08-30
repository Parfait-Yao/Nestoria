import { NextResponse } from "next/server";

import { scopedDb } from "@/lib/session";
import { getAgency } from "@/lib/admin/agency";
import { generateReceiptPdf } from "@/lib/admin/receipt-pdf";

export const runtime = "nodejs";

export async function GET(_req: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, db } = await scopedDb("paiements:read");

  const payment = await db.payment.findUnique({
    where: { id: params.id },
    include: { lease: { include: { locataire: true, property: true } } },
  });
  if (!payment) return NextResponse.json({ error: "Paiement introuvable." }, { status: 404 });
  if (payment.status !== "paye" || !payment.paidDate) {
    return NextResponse.json({ error: "Ce paiement n'a pas encore été réglé." }, { status: 400 });
  }

  const agency = await getAgency(session.user.tenantId);

  const pdf = await generateReceiptPdf({
    agencyName: agency.name,
    agencyPhone: agency.phone,
    agencyAddress: agency.address,
    receiptNumber: payment.id.slice(-8).toUpperCase(),
    locataireName: payment.lease.locataire.name,
    propertyTitle: payment.lease.property.title,
    propertyAddress: payment.lease.property.address,
    amount: payment.amount,
    dueDate: payment.dueDate,
    paidDate: payment.paidDate,
  });

  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="quittance-${payment.id.slice(-8)}.pdf"`,
    },
  });
}
