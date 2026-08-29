import { requireSession } from "@/lib/session";
import { getAgency } from "@/lib/admin/agency";
import { getSubscriptionAccess } from "@/lib/super-admin/subscription";
import { AdminShell } from "@/components/admin/admin-shell";
import { SubscriptionBanner } from "@/components/admin/subscription-banner";

export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const [agency, access] = await Promise.all([getAgency(session.user.tenantId), getSubscriptionAccess(session.user.tenantId)]);

  return (
    <AdminShell
      role={session.user.role}
      agencyName={agency.name}
      userId={session.user.id}
      userName={session.user.name ?? "Utilisateur"}
      userEmail={session.user.email ?? ""}
      banner={access.blocked ? <SubscriptionBanner graceEndsAt={access.graceEndsAt} /> : null}
    >
      {children}
    </AdminShell>
  );
}
