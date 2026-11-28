import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  caption?: string;
}

export function MetricCard({ label, value, icon: Icon, caption = "Registros reais da operação" }: MetricCardProps) {
  return (
    <div className="min-h-36 rounded-[13px] border border-line bg-white px-[21px] py-5 max-md:p-[17px]">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-[#66735d]">{label}</span>
        <span className="flex size-[33px] items-center justify-center rounded-[9px] bg-moss text-[#6b885c] max-sm:hidden">
          <Icon size={19} />
        </span>
      </div>
      <strong className="mt-3 mb-[9px] block text-[31px] leading-none font-semibold tracking-[-1px]">{value}</strong>
      <span className="text-[11px] text-sage">{caption}</span>
    </div>
  );
}
