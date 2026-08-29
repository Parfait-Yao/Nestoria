"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import { SUPER_ADMIN_NAV } from "@/lib/super-admin/nav";
import { superAdminLogoutAction } from "@/lib/super-admin/actions";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { PaletteScope } from "@/components/admin/palette-scope";
import { UserAvatar } from "@/components/ui/user-avatar";

function isActive(pathname: string | null, href: string) {
  return pathname === href || pathname?.startsWith(`${href}/`);
}

function SuperAdminSidebar({ userId, userName, userEmail }: { userId: string; userName: string; userEmail: string }) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-72 shrink-0 flex-col overflow-hidden border-r border-border bg-background text-foreground md:flex">
      <div className="relative overflow-hidden px-6 py-7">
        <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-primary/25 to-secondary/25 blur-2xl" />
        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-primary-foreground shadow-glow">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold leading-tight">Nestoria</p>
            <p className="text-xs text-foreground/55">Espace super admin</p>
          </div>
        </div>
      </div>

      <div className="mx-6 h-px bg-gradient-to-r from-border via-border to-transparent" />

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-5">
        {SUPER_ADMIN_NAV.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all",
                active ? "bg-primary text-primary-foreground shadow-glow" : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
                  active ? "bg-white/20 text-primary-foreground" : "bg-primary/12 text-primary"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="relative m-4 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-accent/60 to-accent/20 p-3 shadow-soft">
        <div className="flex items-center gap-2.5">
          <UserAvatar userId={userId} name={userName} size="sm" className="ring-2 ring-card" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{userName}</p>
            <p className="truncate text-[11px] text-foreground/55">Super admin</p>
          </div>
          <form action={superAdminLogoutAction}>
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
    </aside>
  );
}

function SuperAdminBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="flex items-stretch border-t border-border bg-card/95 backdrop-blur-sm md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {SUPER_ADMIN_NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link key={item.href} href={item.href} className="flex flex-1 flex-col items-center gap-0.5 py-2 text-center active:opacity-70">
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              )}
            >
              <item.icon className="h-5 w-5" />
            </span>
            <span className={cn("text-[10px] font-medium leading-none", active ? "text-primary" : "text-muted-foreground")}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export function SuperAdminShell({
  userId,
  userName,
  userEmail,
  children,
}: {
  userId: string;
  userName: string;
  userEmail: string;
  children: React.ReactNode;
}) {
  return (
    <div data-palette="terracotta" className="flex h-screen w-full overflow-hidden bg-background">
      <PaletteScope />
      <SuperAdminSidebar userId={userId} userName={userName} userEmail={userEmail} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between gap-3 border-b border-border/70 bg-card/80 px-4 py-4 backdrop-blur-sm sm:px-7">
          <p className="text-sm font-semibold leading-tight">
            Espace plateforme — <span className="text-primary">{userName.split(" ")[0]}</span>
          </p>
          <ThemeToggle className="rounded-full" />
        </header>
        <main className="flex-1 overflow-y-auto bg-background p-4 sm:p-6 lg:p-8">{children}</main>
        <SuperAdminBottomNav />
      </div>
    </div>
  );
}
