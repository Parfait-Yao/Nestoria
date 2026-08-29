"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

import { requireActionSession } from "@/lib/session";
import { teamMemberSchema, teamMemberUpdateSchema } from "@/lib/admin/validation";

export async function createTeamMemberAction(formData: FormData) {
  const { session, db } = await requireActionSession("agents:manage");
  const input = teamMemberSchema.parse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });

  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) throw new Error("Un membre avec cet email existe déjà.");

  const passwordHash = await bcrypt.hash(input.password, 10);
  await db.user.create({
    data: { tenantId: session.user.tenantId, name: input.name, email: input.email, passwordHash, role: input.role },
  });

  revalidatePath("/admin/agents");
}

export async function updateTeamMemberAction(userId: string, formData: FormData) {
  const { session, db } = await requireActionSession("agents:manage");
  const input = teamMemberUpdateSchema.parse({
    userId,
    role: formData.get("role") || undefined,
    active: formData.has("active") ? formData.get("active") === "true" : undefined,
  });

  if (userId === session.user.id && (input.role === "agent" || input.role === "comptable" || input.active === false)) {
    throw new Error("Vous ne pouvez pas retirer vos propres droits de propriétaire.");
  }

  await db.user.update({
    where: { id: userId },
    data: { ...(input.role ? { role: input.role } : {}), ...(input.active !== undefined ? { active: input.active } : {}) },
  });

  revalidatePath("/admin/agents");
}
