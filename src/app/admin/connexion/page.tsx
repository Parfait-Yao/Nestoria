import type { Metadata } from "next";

import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = { title: "Connexion agence — Nestoria" };

export default function AdminConnexionPage({
  searchParams,
}: {
  searchParams: { from?: string };
}) {
  const redirectTo = searchParams.from && searchParams.from.startsWith("/admin") ? searchParams.from : "/admin/dashboard";

  return (
    <div className="flex min-h-screen items-center justify-center bg-mesh bg-background p-4">
      <AdminLoginForm redirectTo={redirectTo} />
    </div>
  );
}
