import { generateSecret, generateURI, verifySync } from "otplib";
import QRCode from "qrcode";

// otplib v13's top-level API (generateSecret/generateURI/verifySync) is a
// functional rewrite, unrelated to the older `authenticator` namespace
// object from otplib v10-12 docs — verified against the installed version
// before wiring this in. epoch/epochTolerance are both in *seconds*.
const ISSUER = "Nestoria Super Admin";

export function generateTotpSecret(): string {
  return generateSecret();
}

export async function generateTotpQrCode(email: string, secret: string): Promise<string> {
  const otpauth = generateURI({ issuer: ISSUER, label: email, secret });
  return QRCode.toDataURL(otpauth);
}

export function verifyTotpCode(secret: string, code: string): boolean {
  const token = code.trim();
  if (!/^\d{6}$/.test(token)) return false;
  try {
    // epochTolerance: 30s = accept one step of clock drift either side.
    return verifySync({ secret, token, epochTolerance: 30 }).valid;
  } catch {
    return false;
  }
}
