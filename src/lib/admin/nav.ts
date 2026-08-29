import { Bot, Building2, LayoutDashboard, MessageSquare, Settings, UserCog, Users, Wallet, Wrench } from "lucide-react";

import type { Capability } from "@/lib/rbac";

export interface AdminNavItem {
  href: string;
  label: string;
  /** Court libellé pour la barre de navigation mobile (icône + libellé), sinon `label`. */
  shortLabel?: string;
  icon: typeof LayoutDashboard;
  capability: Capability;
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: "Général",
    items: [
      { href: "/admin/dashboard", label: "Tableau de bord", shortLabel: "Accueil", icon: LayoutDashboard, capability: "dashboard:read" },
    ],
  },
  {
    label: "Gestion",
    items: [
      { href: "/admin/biens", label: "Biens", icon: Building2, capability: "biens:read" },
      { href: "/admin/locataires", label: "Locataires", icon: Users, capability: "locataires:read" },
      { href: "/admin/paiements", label: "Paiements", icon: Wallet, capability: "paiements:read" },
      { href: "/admin/tickets", label: "Signalements", icon: Wrench, capability: "tickets:read" },
    ],
  },
  {
    label: "Relation client",
    items: [{ href: "/admin/messagerie", label: "Messagerie", icon: MessageSquare, capability: "messagerie:read" }],
  },
  {
    label: "Assistant",
    items: [{ href: "/admin/agent-ia", label: "Agent IA", icon: Bot, capability: "agent-ia:read" }],
  },
  {
    label: "Organisation",
    items: [
      { href: "/admin/agents", label: "Équipe", icon: UserCog, capability: "agents:manage" },
      { href: "/admin/parametres", label: "Paramètres", icon: Settings, capability: "parametres:manage" },
    ],
  },
];

export const ADMIN_NAV: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap((g) => g.items);
