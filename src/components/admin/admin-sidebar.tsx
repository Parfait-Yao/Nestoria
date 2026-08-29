"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, LogOut } from "lucide-react";

import { cn } from "@/lib/utils";
import { can, ROLE_LABELS, type Role } from "@/lib/rbac";
import { ADMIN_NAV_GROUPS } from "@/lib/admin/nav";
import { logoutAction } from "@/lib/admin/actions/session";
import { UserAvatar } from "@/components/ui/user-avatar";

const ICON_TONES = [
  "bg-primary/12 text-primary",
  "bg-secondary/15 text-secondary-foreground",
  "bg-info/12 text-info",
  "bg-success/12 text-success",
];

export function AdminSidebar({
  role,
  agencyName,
  userId,
  userName,
  userEmail,
  collapsed = false,
}: {
  role: Role;
  agencyName: string;
  userId: string;
  userName: string;
  userEmail: string;
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const groups = ADMIN_NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((item) => can(role, item.capability)) })).filter(
    (g) => g.items.length > 0
  );

  let iconIndex = -1;

  return (
    <aside
      className={cn(
        "hidden shrink-0 overflow-hidden border-r border-border bg-background text-foreground transition-[width] duration-200 md:flex md:flex-col",
        collapsed ? "md:w-0 md:border-r-0" : "md:w-72"
      )}
    >
      <div className="flex h-full w-72 shrink-0 flex-col">
        <div className="relative overflow-hidden px-6 py-7">
          <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-primary/25 to-secondary/25 blur-2xl" />
          <div className="relative flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-primary-foreground shadow-glow">
              <Building2 className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold leading-tight">{agencyName}</p>
              <p className="text-xs text-foreground/55">Espace agence</p>
            </div>
          </div>
        </div>

        <div className="mx-6 h-px bg-gradient-to-r from-border via-border to-transparent" />

        <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-5">
          {groups.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <p className="px-4 text-[10px] font-bold uppercase tracking-wider text-foreground/40">{group.label}</p>
              {group.items.map((item) => {
                const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                iconIndex++;
                const tone = ICON_TONES[iconIndex % ICON_TONES.length];
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all",
                      active
                        ? "bg-primary text-primary-foreground shadow-glow"
                        : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
                        active ? "bg-white/20 text-primary-foreground" : tone
                      )}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                    </span>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="relative m-4 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-accent/60 to-accent/20 p-3 shadow-soft">
          <div className="flex items-center gap-2.5">
            <UserAvatar userId={userId} name={userName} size="sm" className="ring-2 ring-card" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{userName}</p>
              <p className="truncate text-[11px] text-foreground/55">{ROLE_LABELS[role]}</p>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/50 transition-colors hover:bg-destructive/10 hover:text-destructive"
                aria-label="Déconnexion"
                title="Déconnexion"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
          {userEmail ? <p className="truncate px-0.5 pt-2 text-[11px] text-foreground/45">{userEmail}</p> : null}
        </div>
      </div>
    </aside>
  );
}
