import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
}

export function MetricCard({ label, value, icon: Icon }: MetricCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-md border border-line bg-white p-4">
      <span className="hidden size-11 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary sm:flex">
        <Icon size={20} />
      </span>
      <div>
        <span className="text-muted">{label}</span>
        <strong className="block text-2xl leading-tight font-semibold">{value}</strong>
      </div>
    </div>
  );
}
