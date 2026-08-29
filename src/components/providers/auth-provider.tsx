"use client";

import * as React from "react";

import type { VisitorUser } from "@/lib/types";
import { loginWithPassword, signup as signupApi, verifyOtp } from "@/lib/api/auth";

interface AuthContextValue {
  user: VisitorUser | null;
  ready: boolean;
  login: (identifier: string, password: string) => Promise<VisitorUser>;
  signup: (name: string, identifier: string, password: string) => Promise<VisitorUser>;
  confirmOtp: (phone: string, code: string, name?: string) => Promise<VisitorUser>;
  logout: () => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);
const SESSION_KEY = "nestoria-visitor-session";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<VisitorUser | null>(null);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {
      // ignore corrupted session
    } finally {
      setReady(true);
    }
  }, []);

  const persist = React.useCallback((next: VisitorUser | null) => {
    setUser(next);
    if (next) localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    else localStorage.removeItem(SESSION_KEY);
  }, []);

  const login = React.useCallback(
    async (identifier: string, password: string) => {
      const next = await loginWithPassword(identifier, password);
      persist(next);
      return next;
    },
    [persist]
  );

  const signup = React.useCallback(
    async (name: string, identifier: string, password: string) => {
      const next = await signupApi(name, identifier, password);
      persist(next);
      return next;
    },
    [persist]
  );

  const confirmOtp = React.useCallback(
    async (phone: string, code: string, name?: string) => {
      const next = await verifyOtp(phone, code, name);
      persist(next);
      return next;
    },
    [persist]
  );

  const logout = React.useCallback(() => persist(null), [persist]);

  const value = React.useMemo(
    () => ({ user, ready, login, signup, confirmOtp, logout }),
    [user, ready, login, signup, confirmOtp, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
