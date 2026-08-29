import { requireSuperAdminSession } from "@/lib/super-admin/session";
import { SuperAdminShell } from "@/components/super-admin/shell";

export default async function SuperAdminAppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSuperAdminSession();

  return (
    <SuperAdminShell userId={session.user.id} userName={session.user.name ?? "Super admin"} userEmail={session.user.email ?? ""}>
      {children}
    </SuperAdminShell>
  );
}
