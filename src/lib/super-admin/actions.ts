"use server";

import { signOut } from "@/auth";

export async function superAdminLogoutAction() {
  await signOut({ redirectTo: "/super-admin/connexion" });
}
