import { Building2, LineChart, Wallet } from "lucide-react";

export interface SuperAdminNavItem {
  href: string;
  label: string;
  icon: typeof Building2;
}

export const SUPER_ADMIN_NAV: SuperAdminNavItem[] = [
  { href: "/super-admin/agences", label: "Agences", icon: Building2 },
  { href: "/super-admin/paiements", label: "Paiements", icon: Wallet },
  { href: "/super-admin/statistiques", label: "Statistiques", icon: LineChart },
];
