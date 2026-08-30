import type { Metadata } from "next";

import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = { title: "Connexion agence — Nestoria" };

export default async function AdminConnexionPage(
  props: {
    searchParams: Promise<{ from?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const redirectTo = searchParams.from && searchParams.from.startsWith("/admin") ? searchParams.from : "/admin/dashboard";

  return (
    <div className="flex min-h-screen items-center justify-center bg-mesh bg-background p-4">
      <AdminLoginForm redirectTo={redirectTo} />
    </div>
  );
}
