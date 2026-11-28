import type { ReactNode } from "react";

export interface FieldProps {
  label: ReactNode;
  optional?: boolean | string;
  error?: string;
  help?: ReactNode;
  className?: string;
}

export function Field({ label, optional, error, help, className = "", children }: FieldProps & { children: ReactNode }) {
  return (
    <label className={className}>
      <span>
        {label}{" "}
        {optional && <span className="text-[11px] font-normal text-sage">{optional === true ? "opcional" : optional}</span>}
      </span>
      {children}
      {error && <span className="text-xs font-medium text-[#b42318]">{error}</span>}
      {help && <span className="text-xs font-normal text-sage">{help}</span>}
    </label>
  );
}
