import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/db";

/**
 * Generic, provider-agnostic SaaS billing webhook — see plan for why (no
 * payment provider is integrated yet; this contract is swappable later
 * without touching AgencySubscription/PlatformPayment). Idempotent via
 * `externalReference`: providers retry on non-2xx, so replays must be safe.
 */
const payloadSchema = z.object({
  externalReference: z.string().min(1),
  tenantId: z.string().min(1),
  amount: z.number().int().positive(),
  status: z.enum(["recu", "echoue"]),
  provider: z.string().optional(),
  periodStart: z.string().datetime().optional(),
  periodEnd: z.string().datetime().optional(),
  paidAt: z.string().datetime().optional(),
});

function isSignatureValid(rawBody: string, signatureHeader: string | null): boolean {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret || !signatureHeader) return false;

  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(signatureHeader);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const rawBody = await request.text();

  if (!isSignatureValid(rawBody, request.headers.get("x-signature"))) {
    return NextResponse.json({ error: "Signature invalide." }, { status: 401 });
  }

  const parsed = payloadSchema.safeParse(JSON.parse(rawBody));
  if (!parsed.success) {
    return NextResponse.json({ error: "Payload invalide." }, { status: 400 });
  }
  const data = parsed.data;

  const subscription = await prisma.agencySubscription.findUnique({ where: { tenantId: data.tenantId } });
  if (!subscription) {
    return NextResponse.json({ error: "Abonnement introuvable pour ce tenant." }, { status: 404 });
  }

  await prisma.platformPayment.upsert({
    where: { externalReference: data.externalReference },
    update: {
      status: data.status,
      amount: data.amount,
      provider: data.provider,
      rawPayload: data,
      periodStart: data.periodStart ? new Date(data.periodStart) : undefined,
      periodEnd: data.periodEnd ? new Date(data.periodEnd) : undefined,
      paidAt: data.paidAt ? new Date(data.paidAt) : undefined,
    },
    create: {
      tenantId: data.tenantId,
      agencySubscriptionId: subscription.id,
      externalReference: data.externalReference,
      status: data.status,
      amount: data.amount,
      provider: data.provider,
      rawPayload: data,
      periodStart: data.periodStart ? new Date(data.periodStart) : undefined,
      periodEnd: data.periodEnd ? new Date(data.periodEnd) : undefined,
      paidAt: data.paidAt ? new Date(data.paidAt) : undefined,
    },
  });

  if (data.status === "recu") {
    await prisma.agencySubscription.update({
      where: { tenantId: data.tenantId },
      data: {
        status: "actif",
        lastPaymentAt: data.paidAt ? new Date(data.paidAt) : new Date(),
        currentPeriodEnd: data.periodEnd ? new Date(data.periodEnd) : subscription.currentPeriodEnd,
        graceEndsAt: null,
      },
    });
  }

  return NextResponse.json({ ok: true });
}
