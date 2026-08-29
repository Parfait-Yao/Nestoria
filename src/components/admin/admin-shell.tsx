"use client";

import * as React from "react";

import type { Role } from "@/lib/rbac";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { AdminBottomNav } from "@/components/admin/admin-bottom-nav";
import { PaletteScope } from "@/components/admin/palette-scope";

const STORAGE_KEY = "nestoria-admin-sidebar-collapsed";

export function AdminShell({
  role,
  agencyName,
  userId,
  userName,
  userEmail,
  banner,
  children,
}: {
  role: Role;
  agencyName: string;
  userId: string;
  userName: string;
  userEmail: string;
  banner?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = React.useState(false);

  React.useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      // localStorage indisponible (navigation privée) : garde la barre ouverte.
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }

  return (
    <div data-palette="terracotta" className="flex h-screen w-full overflow-hidden bg-background">
      <PaletteScope />
      <AdminSidebar
        role={role}
        agencyName={agencyName}
        userId={userId}
        userName={userName}
        userEmail={userEmail}
        collapsed={collapsed}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AdminTopbar name={userName} sidebarCollapsed={collapsed} onToggleSidebar={toggleCollapsed} />
        {banner}
        <main className="flex-1 overflow-y-auto bg-background p-4 sm:p-6 lg:p-8">{children}</main>
        <AdminBottomNav role={role} userId={userId} userName={userName} userEmail={userEmail} />
      </div>
    </div>
  );
}
