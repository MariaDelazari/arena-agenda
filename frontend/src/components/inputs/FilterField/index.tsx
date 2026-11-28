import type { ReactNode } from "react";

export function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex-row items-center gap-2 text-xs font-normal text-[#66775b] [&>input]:!w-auto [&>input]:max-w-[165px] [&>input]:min-h-10 [&>input]:text-xs [&>select]:!w-auto [&>select]:max-w-[200px] [&>select]:min-h-10 [&>select]:text-xs">
      {label}
      {children}
    </label>
  );
}
