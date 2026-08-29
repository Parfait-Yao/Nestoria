export type ReminderChannel = "email" | "sms" | "whatsapp";

export interface ReminderContext {
  locataireName: string;
  propertyTitle: string;
  amount: number;
  dueDate: Date;
}

export function buildReminderMessage(ctx: ReminderContext): string {
  const amount = new Intl.NumberFormat("fr-FR").format(ctx.amount);
  const date = ctx.dueDate.toLocaleDateString("fr-FR");
  return (
    `Bonjour ${ctx.locataireName}, votre loyer de ${amount} FCFA pour "${ctx.propertyTitle}" ` +
    `était attendu le ${date} et reste impayé à ce jour. Merci de régulariser rapidement. — Votre agence`
  );
}

export interface ReminderResult {
  status: "envoye" | "echec";
}

/**
 * Delivery is a logging stub — no SMS/WhatsApp/email provider is wired up
 * (no credentials available in this environment). The trigger logic (who's
 * late, what to say, when to send, and the sent/failed history) is real;
 * only the transport is stubbed. Swap each branch for a real provider
 * (e.g. Resend for email, Twilio for SMS/WhatsApp Cloud API) without
 * touching any caller — they only see `{ status }`.
 */
export async function dispatchReminder(channel: ReminderChannel, to: string | null | undefined, message: string): Promise<ReminderResult> {
  if (!to) return { status: "echec" };

  switch (channel) {
    case "email":
    case "sms":
    case "whatsapp":
      console.log(`[relance:${channel}] -> ${to}\n${message}`);
      return { status: "envoye" };
    default:
      return { status: "echec" };
  }
}
