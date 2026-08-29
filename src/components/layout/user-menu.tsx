"use client";

import * as React from "react";
import Link from "next/link";
import { Building2, Heart, LogOut } from "lucide-react";

import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { UserAvatar } from "@/components/ui/user-avatar";

export function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (!user) return null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full transition-opacity hover:opacity-80"
        aria-label="Menu du compte"
      >
        <UserAvatar userId={user.id} name={user.name} size="sm" />
      </button>
      {open ? (
        <div
          className={cn(
            "absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-soft-lg"
          )}
        >
          <div className="px-2.5 py-2">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email ?? user.phone}</p>
          </div>
          <div className="my-1 h-px bg-border" />
          <Link
            href="/favoris"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm transition-colors hover:bg-accent"
          >
            <Heart className="h-4 w-4" /> Mes favoris
          </Link>
          <Link
            href="/admin/dashboard"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm transition-colors hover:bg-accent"
          >
            <Building2 className="h-4 w-4" /> Espace agence
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              setOpen(false);
            }}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" /> Se déconnecter
          </button>
        </div>
      ) : null}
    </div>
  );
}
