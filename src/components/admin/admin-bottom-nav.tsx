"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { LogOut, MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import { can, ROLE_LABELS, type Role } from "@/lib/rbac";
import { ADMIN_NAV } from "@/lib/admin/nav";
import { logoutAction } from "@/lib/admin/actions/session";
import { UserAvatar } from "@/components/ui/user-avatar";

const PRIMARY_COUNT = 4;

export function AdminBottomNav({
  role,
  userId,
  userName,
  userEmail,
}: {
  role: Role;
  userId: string;
  userName: string;
  userEmail: string;
}) {
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const items = ADMIN_NAV.filter((item) => can(role, item.capability));
  const primary = items.slice(0, PRIMARY_COUNT);
  const overflow = items.slice(PRIMARY_COUNT);

  function isActive(href: string) {
    return pathname === href || pathname?.startsWith(`${href}/`);
  }

  return (
    <>
      <nav
        className="flex items-stretch border-t border-border bg-card/95 backdrop-blur-sm md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {primary.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-1 flex-col items-center gap-0.5 py-2 text-center active:opacity-70"
            >
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                )}
              >
                <item.icon className="h-5 w-5" />
              </span>
              <span className={cn("text-[10px] font-medium leading-none", active ? "text-primary" : "text-muted-foreground")}>
                {item.shortLabel ?? item.label}
              </span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="flex flex-1 flex-col items-center gap-0.5 py-2 text-center active:opacity-70"
        >
          <span
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
              sheetOpen ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            )}
          >
            <MoreHorizontal className="h-5 w-5" />
          </span>
          <span className={cn("text-[10px] font-medium leading-none", sheetOpen ? "text-primary" : "text-muted-foreground")}>Plus</span>
        </button>
      </nav>

      <DialogPrimitive.Root open={sheetOpen} onOpenChange={setSheetOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <DialogPrimitive.Content
            className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl border-t border-border bg-card p-4 shadow-2xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom"
            style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 1rem)" }}
          >
            <DialogPrimitive.Title className="sr-only">Plus d&apos;options</DialogPrimitive.Title>
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-muted" />

            <div className="mb-3 flex items-center gap-2.5 rounded-2xl bg-accent/40 p-3">
              <UserAvatar userId={userId} name={userName} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{userName}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {ROLE_LABELS[role]}
                  {userEmail ? ` · ${userEmail}` : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              {overflow.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSheetOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium",
                      active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                        active ? "bg-white/20" : "bg-accent"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                    </span>
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-2 border-t border-border pt-2">
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-destructive/10">
                    <LogOut className="h-4 w-4" />
                  </span>
                  Déconnexion
                </button>
              </form>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
