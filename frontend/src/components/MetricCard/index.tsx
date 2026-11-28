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
    <div className="flex items-center gap-3 rounded-card bg-white p-4 shadow-card sm:gap-4 sm:p-5">
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-12 ${tones[tone]}`}>
        <Icon size={22} />
      </span>
      <div className="min-w-0">
        <strong className="block text-xl leading-tight font-semibold sm:text-2xl">{value}</strong>
        <span className="block text-xs text-muted sm:text-sm">{label}</span>
      </div>
    </div>
  );
}
