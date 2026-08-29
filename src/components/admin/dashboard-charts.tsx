"use client";

import { Area, AreaChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CHART_COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

interface MonthDatum {
  key: string;
  label: string;
  attendu: number;
  encaisse: number;
}

interface StatusDatum {
  name: string;
  value: number;
}

function currencyTick(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
}

export function DashboardCharts({ months, ticketChart }: { months: MonthDatum[]; ticketChart: StatusDatum[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card className="rounded-2xl border-border/70 shadow-soft lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Loyers — 6 derniers mois</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={months} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="fillAttendu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS[1]} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={CHART_COLORS[1]} stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="fillEncaisse" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS[0]} stopOpacity={0.45} />
                  <stop offset="95%" stopColor={CHART_COLORS[0]} stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={currencyTick}
                tick={{ fontSize: 12 }}
                stroke="hsl(var(--muted-foreground))"
                width={48}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => `${new Intl.NumberFormat("fr-FR").format(Number(value))} FCFA`}
                contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 12 }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="attendu"
                name="Attendu"
                stroke={CHART_COLORS[1]}
                strokeWidth={2.5}
                fill="url(#fillAttendu)"
                dot={{ r: 3, strokeWidth: 0, fill: CHART_COLORS[1] }}
                activeDot={{ r: 5 }}
              />
              <Area
                type="monotone"
                dataKey="encaisse"
                name="Encaissé"
                stroke={CHART_COLORS[0]}
                strokeWidth={2.5}
                fill="url(#fillEncaisse)"
                dot={{ r: 3, strokeWidth: 0, fill: CHART_COLORS[0] }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">Signalements par statut</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          {ticketChart.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Aucun ticket</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ticketChart}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={54}
                  outerRadius={84}
                  paddingAngle={3}
                  cornerRadius={8}
                  stroke="none"
                >
                  {ticketChart.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
