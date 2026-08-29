import type { VisitorUser } from "@/lib/types";
import { delay } from "@/lib/api/delay";

/**
 * There is no auth backend yet — this simulates one against localStorage so
 * the visitor flows (login/signup/OTP, session persistence) can be built and
 * demoed end-to-end, then swapped for real API calls later.
 */
const USERS_KEY = "nestoria-visitor-users";
const DEMO_OTP_CODE = "123456";

function loadUsers(): Record<string, VisitorUser> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function saveUsers(users: Record<string, VisitorUser>) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function deriveNameFromIdentifier(identifier: string): string {
  if (identifier.includes("@")) {
    const local = identifier.split("@")[0].replace(/[._-]+/g, " ");
    return local.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  const digits = identifier.replace(/\D/g, "");
  return `Membre ${digits.slice(-4) || "Nestoria"}`;
}

export async function loginWithPassword(identifier: string, password: string): Promise<VisitorUser> {
  const trimmed = identifier.trim();
  if (!trimmed || !password) {
    throw new Error("Identifiant et mot de passe requis.");
  }
  const users = loadUsers();
  const key = trimmed.toLowerCase();
  const user: VisitorUser =
    users[key] ?? {
      id: `usr-${Math.random().toString(36).slice(2, 10)}`,
      name: deriveNameFromIdentifier(trimmed),
      email: trimmed.includes("@") ? trimmed : undefined,
      phone: !trimmed.includes("@") ? trimmed : undefined,
    };
  users[key] = user;
  saveUsers(users);
  return delay(user, 650);
}

export async function signup(name: string, identifier: string, password: string): Promise<VisitorUser> {
  const trimmed = identifier.trim();
  if (!name.trim() || !trimmed || !password) {
    throw new Error("Tous les champs sont requis.");
  }
  const users = loadUsers();
  const key = trimmed.toLowerCase();
  const user: VisitorUser = {
    id: users[key]?.id ?? `usr-${Math.random().toString(36).slice(2, 10)}`,
    name: name.trim(),
    email: trimmed.includes("@") ? trimmed : undefined,
    phone: !trimmed.includes("@") ? trimmed : undefined,
  };
  users[key] = user;
  saveUsers(users);
  return delay(user, 700);
}

export async function requestOtp(phone: string): Promise<{ demoCode: string }> {
  if (!phone.trim()) throw new Error("Numéro de téléphone requis.");
  return delay({ demoCode: DEMO_OTP_CODE }, 500);
}

export async function verifyOtp(phone: string, code: string, name?: string): Promise<VisitorUser> {
  if (code.trim() !== DEMO_OTP_CODE) {
    throw new Error("Code incorrect. Veuillez réessayer.");
  }
  const users = loadUsers();
  const key = phone.trim();
  const user: VisitorUser = users[key] ?? {
    id: `usr-${Math.random().toString(36).slice(2, 10)}`,
    name: name?.trim() || deriveNameFromIdentifier(phone),
    phone: phone.trim(),
  };
  users[key] = user;
  saveUsers(users);
  return delay(user, 450);
}

export const AUTH_DEMO_OTP_CODE = DEMO_OTP_CODE;
