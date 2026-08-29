import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

/**
 * Bridges the password step and the TOTP step of super-admin login without
 * ever creating a NextAuth session before both are verified. Signed
 * (HMAC-SHA256) rather than encrypted — it only carries an id and expiry, so
 * there's nothing to hide, only tampering to prevent.
 */
const COOKIE_NAME = "nestoria_super_admin_pending";
const TTL_MS = 5 * 60 * 1000;

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET manquant.");
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export async function createPendingCookie(superAdminId: string) {
  const payload = JSON.stringify({ superAdminId, exp: Date.now() + TTL_MS });
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  const value = `${encoded}.${sign(encoded)}`;
  (await cookies()).set(COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/super-admin",
    maxAge: TTL_MS / 1000,
  });
}

export async function readPendingCookie(): Promise<{ superAdminId: string } | null> {
  const raw = (await cookies()).get(COOKIE_NAME)?.value;
  if (!raw) return null;
  const [encoded, signature] = raw.split(".");
  if (!encoded || !signature) return null;

  const expected = sign(encoded);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as {
      superAdminId: string;
      exp: number;
    };
    if (Date.now() > payload.exp) return null;
    return { superAdminId: payload.superAdminId };
  } catch {
    return null;
  }
}

export async function clearPendingCookie() {
  (await cookies()).delete(COOKIE_NAME);
}
