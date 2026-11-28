import type { ComponentProps, ReactNode } from "react";

type SwitchInputProps = Omit<ComponentProps<"input">, "type"> & { label: ReactNode; description?: ReactNode };

export function SwitchInput({ label, description, className = "", ...props }: SwitchInputProps) {
  return (
    <label className={`cursor-pointer flex-row items-start gap-3 font-normal ${className}`}>
      <input type="checkbox" role="switch" className="peer sr-only" {...props} />
      <span
        aria-hidden
        className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-disabled:opacity-50 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-4"
      />
      <span className="flex flex-col gap-0.5">
        <span className="font-medium">{label}</span>
        {description && <span className="text-xs text-muted">{description}</span>}
      </span>
    </label>
  );
}
