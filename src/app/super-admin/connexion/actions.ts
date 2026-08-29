"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";

import { signIn } from "@/auth";
import { prisma } from "@/lib/db";
import { createPendingCookie, readPendingCookie } from "@/lib/super-admin/pending-2fa";
import { generateTotpSecret, generateTotpQrCode, verifyTotpCode } from "@/lib/super-admin/totp";

export interface SuperAdminLoginState {
  step: "password" | "enroll" | "verify";
  email?: string;
  qr?: string;
  secret?: string;
  error?: string;
}

const INITIAL_STEP: SuperAdminLoginState["step"] = "password";

/**
 * One action, three steps (dispatched on the hidden `step` field) so the
 * whole password → TOTP flow shares a single useFormState hook. 2FA is
 * mandatory: authorize() in src/auth.ts never grants a session without a
 * verified TOTP code, so there is no path that skips "enroll" or "verify".
 */
export async function superAdminLoginAction(
  prevState: SuperAdminLoginState,
  formData: FormData
): Promise<SuperAdminLoginState> {
  const step = String(formData.get("step") ?? INITIAL_STEP);
  const redirectTo = String(formData.get("redirectTo") || "/super-admin/agences");

  if (step === "password") {
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");
    if (!email || !password) return { step: "password", error: "Email et mot de passe requis." };

    const admin = await prisma.superAdminUser.findUnique({ where: { email } });
    if (!admin || !admin.active) return { step: "password", error: "Identifiants incorrects." };

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) return { step: "password", error: "Identifiants incorrects." };

    await createPendingCookie(admin.id);

    // Dev-only bypass — mirrors the same NODE_ENV check in src/auth.ts's
    // super-admin authorize(). Never active for `next build`/`next start`.
    if (process.env.NODE_ENV !== "production") {
      try {
        await signIn("super-admin", { email: admin.email, code: "000000", redirectTo });
        return { step: "password" };
      } catch (error) {
        if (error instanceof AuthError) return { step: "password", error: "Erreur de connexion (dev bypass)." };
        throw error;
      }
    }

    if (!admin.totpEnabled) {
      const secret = admin.totpSecret ?? generateTotpSecret();
      if (!admin.totpSecret) {
        await prisma.superAdminUser.update({ where: { id: admin.id }, data: { totpSecret: secret } });
      }
      const qr = await generateTotpQrCode(admin.email, secret);
      return { step: "enroll", email: admin.email, qr, secret };
    }

    return { step: "verify", email: admin.email };
  }

  if (step === "enroll") {
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const code = String(formData.get("code") ?? "");

    const pending = await readPendingCookie();
    const admin = pending ? await prisma.superAdminUser.findUnique({ where: { id: pending.superAdminId } }) : null;
    if (!admin || admin.email !== email || !admin.totpSecret) {
      return { step: "password", error: "Session expirée, recommencez." };
    }

    if (!verifyTotpCode(admin.totpSecret, code)) {
      const qr = await generateTotpQrCode(admin.email, admin.totpSecret);
      return { step: "enroll", email: admin.email, qr, secret: admin.totpSecret, error: "Code incorrect." };
    }

    await prisma.superAdminUser.update({ where: { id: admin.id }, data: { totpEnabled: true } });

    try {
      await signIn("super-admin", { email, code, redirectTo });
      return { step: "verify", email };
    } catch (error) {
      if (error instanceof AuthError) return { step: "verify", email, error: "Erreur de connexion, réessayez." };
      throw error;
    }
  }

  // step === "verify"
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const code = String(formData.get("code") ?? "");
  try {
    await signIn("super-admin", { email, code, redirectTo });
    return { step: "verify", email };
  } catch (error) {
    if (error instanceof AuthError) return { step: "verify", email, error: "Code incorrect." };
    throw error;
  }
}
