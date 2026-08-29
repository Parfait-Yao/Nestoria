import { prisma } from "@/lib/db";

const GRACE_DAYS = Number(process.env.SUBSCRIPTION_GRACE_DAYS ?? 7);

export interface SubscriptionAccess {
  status: "essai" | "actif" | "impaye" | "suspendu" | "aucun";
  blocked: boolean;
  graceEndsAt: Date | null;
}

/**
 * Whether a tenant's admin space should be read-only. Runs against the raw
 * (Node-only) Prisma client — never called from Edge middleware, see
 * src/lib/session.ts for why. "impaye" alone doesn't block: the agency keeps
 * full access until `graceEndsAt`, computed from when it first went unpaid.
 */
export async function getSubscriptionAccess(tenantId: string): Promise<SubscriptionAccess> {
  const subscription = await prisma.agencySubscription.findUnique({ where: { tenantId } });
  if (!subscription) return { status: "aucun", blocked: false, graceEndsAt: null };

  if (subscription.status === "suspendu") {
    return { status: "suspendu", blocked: true, graceEndsAt: subscription.graceEndsAt };
  }

  if (subscription.status === "impaye") {
    const graceEndsAt = subscription.graceEndsAt ?? addDays(subscription.updatedAt, GRACE_DAYS);
    return { status: "impaye", blocked: new Date() > graceEndsAt, graceEndsAt };
  }

  return { status: subscription.status, blocked: false, graceEndsAt: subscription.graceEndsAt };
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}
