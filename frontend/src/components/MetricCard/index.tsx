import type { LucideIcon } from "lucide-react";

export type MetricTone = "primary" | "info" | "warning" | "success";

const tones: Record<MetricTone, string> = {
  primary: "bg-primary-soft text-primary",
  info: "bg-info-soft text-info",
  warning: "bg-warning-soft text-warning",
  success: "bg-success-soft text-success",
};

interface MetricCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: MetricTone;
}

export function MetricCard({ label, value, icon: Icon, tone = "primary" }: MetricCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-card bg-white p-5 shadow-card">
      <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon size={22} />
      </span>
      <div className="min-w-0">
        <strong className="block text-2xl leading-tight font-semibold">{value}</strong>
        <span className="text-muted">{label}</span>
      </div>
    </div>
  );
}
