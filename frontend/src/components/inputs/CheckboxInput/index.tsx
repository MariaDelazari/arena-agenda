import type { ComponentProps, ReactNode } from "react";

type CheckboxInputProps = ComponentProps<"input"> & { label: ReactNode; compact?: boolean };

export function CheckboxInput({ label, compact = false, className = "", ...props }: CheckboxInputProps) {
  return (
    <label className={`flex-row items-center ${compact ? "gap-1.5" : "min-h-10 gap-[9px]"} text-xs text-[#637c51] ${className}`}>
      <input type="checkbox" {...props} />
      {label}
    </label>
  );
}
