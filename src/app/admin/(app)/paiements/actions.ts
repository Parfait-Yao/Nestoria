"use server";

import { revalidatePath } from "next/cache";

import { requireActionSession } from "@/lib/session";
import { buildReminderMessage, dispatchReminder } from "@/lib/admin/notifications";
import { paymentMarkPaidSchema, reminderSchema } from "@/lib/admin/validation";

export async function markPaymentPaidAction(formData: FormData) {
  const { db } = await requireActionSession("paiements:write");
  const input = paymentMarkPaidSchema.parse({
    paymentId: formData.get("paymentId"),
    method: formData.get("method"),
  });

  await db.payment.update({
    where: { id: input.paymentId },
    data: { status: "paye", paidDate: new Date(), method: input.method },
  });

  revalidatePath("/admin/paiements");
}

export async function sendReminderAction(formData: FormData) {
  const { session, db } = await requireActionSession("paiements:write");
  const input = reminderSchema.parse({
    paymentId: formData.get("paymentId"),
    channel: formData.get("channel"),
  });

  const payment = await db.payment.findUnique({
    where: { id: input.paymentId },
    include: { lease: { include: { locataire: true, property: true } } },
  });
  if (!payment) throw new Error("Paiement introuvable.");

  const message = buildReminderMessage({
    locataireName: payment.lease.locataire.name,
    propertyTitle: payment.lease.property.title,
    amount: payment.amount,
    dueDate: payment.dueDate,
  });

  const to = input.channel === "email" ? payment.lease.locataire.email : payment.lease.locataire.phone;
  const result = await dispatchReminder(input.channel, to, message);

  await db.reminder.create({
    data: { tenantId: session.user.tenantId, paymentId: payment.id, channel: input.channel, status: result.status, message },
  });

  if (payment.status === "attendu" && payment.dueDate < new Date()) {
    await db.payment.update({ where: { id: payment.id }, data: { status: "retard" } });
  }

  revalidatePath("/admin/paiements");
}

/**
 * Creates this month's rent payment (status "attendu") for every active
 * lease that doesn't already have one. Manual trigger — no cron in this
 * environment; wiring a scheduled job to call this monthly is a trivial
 * follow-up, not a schema/logic change.
 */
export async function generateMonthlyPaymentsAction() {
  const { session, db } = await requireActionSession("paiements:write");

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const activeLeases = await db.lease.findMany({ where: { status: "actif" } });
  const existing = await db.payment.findMany({
    where: { dueDate: { gte: monthStart, lt: monthEnd } },
    select: { leaseId: true },
  });
  const existingLeaseIds = new Set(existing.map((p) => p.leaseId));

  for (const lease of activeLeases) {
    if (existingLeaseIds.has(lease.id)) continue;
    const dueDate = new Date(now.getFullYear(), now.getMonth(), Math.min(lease.dueDay, 28));
    await db.payment.create({
      data: {
        tenantId: session.user.tenantId,
        leaseId: lease.id,
        amount: lease.rentAmount,
        dueDate,
        status: dueDate < now ? "retard" : "attendu",
      },
    });
  }

  revalidatePath("/admin/paiements");
}
