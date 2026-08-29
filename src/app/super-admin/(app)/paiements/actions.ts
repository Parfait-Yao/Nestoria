"use server";

import { revalidatePath } from "next/cache";

import { requireSuperAdminActionSession } from "@/lib/super-admin/session";
import { prisma } from "@/lib/db";

/**
 * Manual trigger — no cron in this environment, same documented pattern as
 * generateMonthlyPaymentsAction (src/app/admin/(app)/paiements/actions.ts).
 * Delivery is a logging stub, same reasoning as dispatchReminder
 * (src/lib/admin/notifications.ts): no email/SMS provider is wired up yet.
 */
export async function sendUpcomingExpiryRemindersAction() {
  await requireSuperAdminActionSession();

  const now = new Date();
  const soon = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const subscriptions = await prisma.agencySubscription.findMany({
    where: { currentPeriodEnd: { gte: now, lte: soon }, status: { in: ["actif", "essai"] } },
    include: { agency: { select: { name: true } } },
  });

  for (const subscription of subscriptions) {
    const message = `Votre abonnement Nestoria (${subscription.agency.name}) arrive à échéance le ${subscription.currentPeriodEnd?.toLocaleDateString("fr-FR")}. Merci de renouveler pour éviter une suspension.`;
    console.log(`[relance-plateforme] -> ${subscription.agency.name}\n${message}`);

    await prisma.platformPaymentReminder.create({
      data: {
        tenantId: subscription.tenantId,
        agencySubscriptionId: subscription.id,
        channel: "email",
        status: "envoye",
        message,
      },
    });
  }

  revalidatePath("/super-admin/paiements");
}
