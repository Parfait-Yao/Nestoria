import { redirect } from "next/navigation";
import type { Session } from "next-auth";

import { auth } from "@/auth";
import { can, type Capability, type Role } from "@/lib/rbac";
import { getScopedPrismaClient } from "@/lib/tenant-db";
import { getSubscriptionAccess } from "@/lib/super-admin/subscription";

/** A session known (at the type level) to belong to a tenant user, not a super admin. */
export type TenantSession = Session & { user: Session["user"] & { tenantId: string; role: Role } };

/** For Server Components / pages: redirects to login when unauthenticated. */
export async function requireSession(): Promise<TenantSession> {
  const session = await auth();
  if (!session?.user || session.user.kind !== "tenant") redirect("/admin/connexion");
  return session as TenantSession;
}

/** For Server Components / pages: redirects when the role lacks the capability. */
export async function requireCapability(capability: Capability) {
  const session = await requireSession();
  if (!can(session.user.role, capability)) {
    redirect("/admin/dashboard?erreur=acces_refuse");
  }
  return session;
}

/** For Server Components / pages: session + tenant-scoped Prisma client in one call. */
export async function scopedDb(capability?: Capability) {
  const session = capability ? await requireCapability(capability) : await requireSession();
  return { session, db: getScopedPrismaClient(session.user.tenantId) };
}

/**
 * For Server Actions: throws instead of redirecting, so the action's
 * try/catch can turn it into a `{ error }` form-state message rather than a
 * hard navigation mid-mutation.
 *
 * Also enforces the subscription gate here (not in middleware — see
 * src/lib/super-admin/subscription.ts for why): every existing write action
 * already calls this, so a blocked agency is locked out of every mutation
 * from one place, while reads (scopedDb) keep working — true read-only.
 */
export async function requireActionSession(capability?: Capability) {
  const session = await auth();
  if (!session?.user || session.user.kind !== "tenant") throw new Error("Session expirée. Reconnectez-vous.");
  const tenantSession = session as TenantSession;
  if (capability && !can(tenantSession.user.role, capability)) {
    throw new Error("Action non autorisée pour votre rôle.");
  }

  const access = await getSubscriptionAccess(tenantSession.user.tenantId);
  if (access.blocked) {
    throw new Error("Paiement requis pour continuer. Contactez votre agence.");
  }

  return { session: tenantSession, db: getScopedPrismaClient(tenantSession.user.tenantId) };
}
