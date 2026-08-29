import type { Metadata } from "next";
import { Building2, CheckCircle2, TrendingUp, Wrench } from "lucide-react";

import { scopedDb } from "@/lib/session";
import { formatPrice } from "@/lib/format";
import { DashboardCharts } from "@/components/admin/dashboard-charts";
import { KpiCard } from "@/components/admin/kpi-card";

export const metadata: Metadata = { title: "Tableau de bord — Admin Nestoria" };

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(d: Date) {
  return d.toLocaleDateString("fr-FR", { month: "short" });
}

export default async function DashboardPage() {
  const { db } = await scopedDb("dashboard:read");

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [properties, openTickets, monthPayments, chartPayments, ticketsByStatus] = await Promise.all([
    db.property.findMany({ select: { status: true } }),
    db.ticket.count({ where: { status: { in: ["nouveau", "en_cours"] } } }),
    db.payment.findMany({
      where: { dueDate: { gte: monthStart, lt: monthEnd } },
      select: { amount: true, status: true },
    }),
    db.payment.findMany({
      where: { dueDate: { gte: sixMonthsAgo, lt: monthEnd } },
      select: { amount: true, status: true, dueDate: true },
    }),
    db.ticket.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const activeProperties = properties.filter((p) => p.status !== "inactif").length;
  const rentedProperties = properties.filter((p) => p.status === "loue").length;
  const occupancyRate = activeProperties > 0 ? Math.round((rentedProperties / activeProperties) * 100) : 0;

  const rentExpected = monthPayments.reduce((sum, p) => sum + p.amount, 0);
  const rentCollected = monthPayments.filter((p) => p.status === "paye").reduce((sum, p) => sum + p.amount, 0);

  const months: { key: string; label: string; attendu: number; encaisse: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: monthKey(d), label: monthLabel(d), attendu: 0, encaisse: 0 });
  }
  for (const p of chartPayments) {
    const bucket = months.find((m) => m.key === monthKey(p.dueDate));
    if (!bucket) continue;
    bucket.attendu += p.amount;
    if (p.status === "paye") bucket.encaisse += p.amount;
  }

  const statusLabels: Record<string, string> = { nouveau: "Nouveau", en_cours: "En cours", resolu: "Résolu" };
  const ticketChart = ticketsByStatus.map((t) => ({ name: statusLabels[t.status] ?? t.status, value: t._count._all }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold">Tableau de bord</h1>
        <p className="text-sm text-muted-foreground">Vue d’ensemble de votre agence.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Biens actifs" value={activeProperties} icon={Building2} tone="primary" />
        <KpiCard label="Taux d’occupation" value={occupancyRate} suffix="%" icon={CheckCircle2} tone="success" />
        <KpiCard
          label="Loyers encaissés / attendus"
          value={formatPrice(rentCollected)}
          suffix={`/ ${formatPrice(rentExpected)}`}
          icon={TrendingUp}
          tone="info"
        />
        <KpiCard label="Signalements ouverts" value={openTickets} icon={Wrench} tone="secondary" />
      </div>

      <DashboardCharts months={months} ticketChart={ticketChart} />
    </div>
  );
}
