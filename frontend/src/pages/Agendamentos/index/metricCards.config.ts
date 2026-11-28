import { Ban, CalendarCheck, Clock, type LucideIcon, TrendingUp } from "lucide-react";
import type { MetricTone } from "../../../components/MetricCard";
import type { DaySummary } from "../../../types";

interface AgendaMetric {
  key: string;
  label: string;
  value: string | number;
  tone: MetricTone;
  icon: LucideIcon;
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function buildAgendaMetrics(summary: DaySummary[], days: number): AgendaMetric[] {
  const bookings = sum(summary.map((day) => day.bookings));
  const minutes = sum(summary.map((day) => day.bookedMinutes));
  const average = days ? bookings / days : 0;

  return [
    { key: "bookings", label: "Reservas no período", value: bookings, tone: "primary", icon: CalendarCheck },
    { key: "hours", label: "Horas reservadas", value: `${Math.round(minutes / 60)}h`, tone: "info", icon: Clock },
    { key: "blocks", label: "Bloqueios", value: sum(summary.map((day) => day.blocks)), tone: "warning", icon: Ban },
    { key: "average", label: "Média por dia", value: average.toLocaleString("pt-BR", { maximumFractionDigits: 1 }), tone: "success", icon: TrendingUp },
  ];
}
