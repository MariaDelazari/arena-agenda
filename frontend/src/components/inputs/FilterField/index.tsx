import type { ReactNode } from "react";

export function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="w-full font-normal text-muted sm:w-auto [&>input]:sm:!w-40 [&>select]:sm:!w-48">
      {label}
      {children}
    </label>
  );
}
