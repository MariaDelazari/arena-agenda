import type { ReactNode } from "react";

export function FormActions({ children }: { children: ReactNode }) {
  return (
    <div className="mt-[25px] flex items-center justify-end gap-2.5 border-t border-[#edf0e5] pt-5">{children}</div>
  );
}
