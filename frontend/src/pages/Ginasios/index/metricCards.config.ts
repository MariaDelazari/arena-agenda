import { CircleCheck, CirclePause, type LucideIcon, Trophy, Users } from "lucide-react";
import type { MetricTone } from "../../../components/MetricCard";
import type { Gym } from "../../../types";

interface GymMetric {
  key: string;
  label: string;
  value: number | string;
  tone: MetricTone;
  icon: LucideIcon;
}

export function buildGymMetrics(gyms: Gym[]): GymMetric[] {
  const active = gyms.filter((gym) => gym.active);
  const capacity = active.reduce((total, gym) => total + (gym.capacity ?? 0), 0);
  const sports = new Set(active.flatMap((gym) => gym.sports.map((sport) => sport.toLowerCase())));

  return [
    { key: "active", label: "Ginásios ativos", value: active.length, tone: "primary", icon: CircleCheck },
    { key: "inactive", label: "Inativos", value: gyms.length - active.length, tone: "warning", icon: CirclePause },
    { key: "capacity", label: "Capacidade total", value: capacity.toLocaleString("pt-BR"), tone: "info", icon: Users },
    { key: "sports", label: "Modalidades", value: sports.size, tone: "success", icon: Trophy },
  ];
}
