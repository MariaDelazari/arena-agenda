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
        {label} {optional && <span className="font-normal text-muted">({optional === true ? "opcional" : optional})</span>}
      </span>
      {children}
      {error && <span className="text-xs font-normal text-danger">{error}</span>}
      {help && !error && <span className="text-xs font-normal text-muted">{help}</span>}
    </label>
  );
}
