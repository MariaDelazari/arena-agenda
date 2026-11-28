import type { ReactNode } from "react";

export function FormActions({ children }: { children: ReactNode }) {
  return <div className="mt-2 flex justify-end gap-2 border-t border-line pt-4">{children}</div>;
}
