import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
}

export function MetricCard({ label, value, icon: Icon }: MetricCardProps) {
  return (
    <div className="rounded-[13px] border border-line bg-white px-[21px] py-5 max-md:p-[17px]">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-[#66735d]">{label}</span>
        <span className="flex size-[33px] items-center justify-center rounded-[9px] bg-moss text-[#6b885c] max-sm:hidden">
          <Icon size={19} />
        </span>
      </div>
      <strong className="mt-3 block text-[31px] leading-none font-semibold tracking-[-1px]">{value}</strong>
    </div>
  );
}
