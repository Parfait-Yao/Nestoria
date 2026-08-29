import { redirect } from "next/navigation";
import type { Session } from "next-auth";

import { auth } from "@/auth";

export type SuperAdminSession = Session & { user: Session["user"] & { id: string } };

/** For Server Components / pages under /super-admin: redirects to its own login when unauthenticated. */
export async function requireSuperAdminSession(): Promise<SuperAdminSession> {
  const session = await auth();
  if (!session?.user || session.user.kind !== "super_admin") redirect("/super-admin/connexion");
  return session as SuperAdminSession;
}

/** For Server Actions under /super-admin: throws instead of redirecting. */
export async function requireSuperAdminActionSession(): Promise<SuperAdminSession> {
  const session = await auth();
  if (!session?.user || session.user.kind !== "super_admin") throw new Error("Session expirée. Reconnectez-vous.");
  return session as SuperAdminSession;
}
