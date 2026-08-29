import type { Metadata } from "next";

import { SuperAdminLoginForm } from "@/components/super-admin/login-form";

export const metadata: Metadata = { title: "Connexion super admin — Nestoria" };

export default function SuperAdminConnexionPage({
  searchParams,
}: {
  searchParams: { from?: string };
}) {
  const redirectTo =
    searchParams.from && searchParams.from.startsWith("/super-admin") ? searchParams.from : "/super-admin/agences";

  return (
    <div className="flex min-h-screen items-center justify-center bg-mesh bg-background p-4">
      <SuperAdminLoginForm redirectTo={redirectTo} />
    </div>
  );
}
