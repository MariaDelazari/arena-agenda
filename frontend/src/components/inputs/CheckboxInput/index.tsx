import type { ComponentProps, ReactNode } from "react";

type CheckboxInputProps = ComponentProps<"input"> & { label: ReactNode };

export function CheckboxInput({ label, className = "", ...props }: CheckboxInputProps) {
  return (
    <label className={`flex-row items-center gap-2 font-normal ${className}`}>
      <input type="checkbox" {...props} />
      {label}
    </label>
  );
}
