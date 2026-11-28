import { CalendarCheck, CalendarRange, Gauge, type LucideIcon, Users } from "lucide-react";
import type { MetricTone } from "../../../components/MetricCard";
import type { Dashboard } from "../../../types";

type Metrics = Dashboard["metrics"];

interface MetricCardConfig {
  key: keyof Metrics;
  label: string;
  tone: MetricTone;
  icon: LucideIcon;
  format?: (value: number) => string;
}

export const metricCardsConfig: MetricCardConfig[] = [
  { key: "todayBookings", label: "Reservas hoje", tone: "primary", icon: CalendarCheck },
  { key: "weekBookings", label: "Reservas nos próximos 7 dias", tone: "info", icon: CalendarRange },
  { key: "occupancyRate", label: "Ocupação da semana", tone: "warning", icon: Gauge, format: (value) => `${Math.round(value * 100)}%` },
  { key: "activeUsers", label: "Usuários ativos", tone: "success", icon: Users },
];

export function buildMetricCards(metrics: Metrics) {
  return metricCardsConfig.map(({ key, format, ...card }) => {
    const value = metrics[key];
    return { ...card, key, value: value === null ? "—" : format ? format(value) : value };
  });
}
