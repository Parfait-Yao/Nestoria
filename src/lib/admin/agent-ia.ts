import type { AdviceContext } from "@/lib/ai";
import { dispatchReminder } from "@/lib/admin/notifications";
import type { ScopedPrismaClient } from "@/lib/tenant-db";

export async function getAdviceContext(db: ScopedPrismaClient): Promise<AdviceContext> {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [latePaymentsCount, openTicketsCount, activeLeasesCount, properties, monthPayments] = await Promise.all([
    db.payment.count({ where: { status: "retard" } }),
    db.ticket.count({ where: { status: { in: ["nouveau", "en_cours"] } } }),
    db.lease.count({ where: { status: "actif" } }),
    db.property.findMany({ select: { status: true } }),
    db.payment.findMany({ where: { dueDate: { gte: monthStart, lt: monthEnd } }, select: { amount: true, status: true } }),
  ]);

  const activeProperties = properties.filter((p) => p.status !== "inactif").length;
  const rentedProperties = properties.filter((p) => p.status === "loue").length;
  const occupancyRate = activeProperties > 0 ? Math.round((rentedProperties / activeProperties) * 100) : 0;

  const rentExpectedThisMonth = monthPayments.reduce((sum, p) => sum + p.amount, 0);
  const rentCollectedThisMonth = monthPayments.filter((p) => p.status === "paye").reduce((sum, p) => sum + p.amount, 0);

  return {
    latePaymentsCount,
    openTicketsCount,
    activeLeasesCount,
    occupancyRate,
    rentCollectedThisMonth,
    rentExpectedThisMonth,
  };
}

/**
 * Déclenchement manuel/paresseux : aucun cron n'existe dans ce projet et
 * aucun credential WhatsApp n'est configuré (dispatchReminder reste un stub
 * loggé). Chaque visite de /admin/agent-ia envoie ici les messages dont
 * l'heure programmée est passée, avant que la page ne lise la liste des
 * messages programmés — un vrai worker/cron pourra appeler cette même
 * fonction plus tard sans rien changer aux appelants.
 */
export async function dispatchDueScheduledMessages(db: ScopedPrismaClient): Promise<{ dispatched: number }> {
  const due = await db.scheduledWhatsappMessage.findMany({
    where: { status: "en_attente", scheduledFor: { lte: new Date() } },
    include: { recipients: true },
  });

  for (const scheduled of due) {
    let allSucceeded = true;

    for (const recipient of scheduled.recipients) {
      if (recipient.status !== "en_attente") continue;

      const result = await dispatchReminder("whatsapp", recipient.phone, scheduled.message);
      if (result.status === "envoye") {
        await db.scheduledWhatsappRecipient.update({
          where: { id: recipient.id },
          data: { status: "envoye", sentAt: new Date() },
        });
      } else {
        allSucceeded = false;
        await db.scheduledWhatsappRecipient.update({
          where: { id: recipient.id },
          data: { status: "echec", error: "Échec de l'envoi." },
        });
      }
    }

    await db.scheduledWhatsappMessage.update({
      where: { id: scheduled.id },
      data: { status: allSucceeded ? "envoye" : "echec" },
    });
  }

  return { dispatched: due.length };
}
