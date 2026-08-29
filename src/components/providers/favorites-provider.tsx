"use client";

import * as React from "react";

import { useAuth } from "@/components/providers/auth-provider";

interface FavoritesContextValue {
  ids: string[];
  ready: boolean;
  isFavorite: (id: string) => boolean;
  toggle: (id: string) => void;
}

const FavoritesContext = React.createContext<FavoritesContextValue | null>(null);
const GUEST_KEY = "nestoria-favorites-guest";
const userKey = (id: string) => `nestoria-favorites-${id}`;

function readIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { user, ready: authReady } = useAuth();
  const [ids, setIds] = React.useState<string[]>([]);
  const [ready, setReady] = React.useState(false);
  const mergedForUser = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!authReady) return;

    if (!user) {
      setIds(readIds(GUEST_KEY));
      mergedForUser.current = null;
      setReady(true);
      return;
    }

    // Merge once per login: guest favorites saved before authentication join
    // this account's list, then the guest bucket is cleared.
    if (mergedForUser.current !== user.id) {
      const guestIds = readIds(GUEST_KEY);
      const userIds = readIds(userKey(user.id));
      const merged = guestIds.length ? Array.from(new Set([...userIds, ...guestIds])) : userIds;
      if (guestIds.length) {
        localStorage.setItem(userKey(user.id), JSON.stringify(merged));
        localStorage.removeItem(GUEST_KEY);
      }
      mergedForUser.current = user.id;
      setIds(merged);
    } else {
      setIds(readIds(userKey(user.id)));
    }
    setReady(true);
  }, [user, authReady]);

  const toggle = React.useCallback(
    (id: string) => {
      setIds((current) => {
        const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
        localStorage.setItem(user ? userKey(user.id) : GUEST_KEY, JSON.stringify(next));
        return next;
      });
    },
    [user]
  );

  const isFavorite = React.useCallback((id: string) => ids.includes(id), [ids]);

  const value = React.useMemo(
    () => ({ ids, ready, isFavorite, toggle }),
    [ids, ready, isFavorite, toggle]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = React.useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within a FavoritesProvider");
  return ctx;
}
