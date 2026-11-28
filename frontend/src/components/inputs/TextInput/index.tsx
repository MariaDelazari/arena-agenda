import type { ComponentProps, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Field, type FieldProps } from "../shared/Field";

type TextInputProps = FieldProps & ComponentProps<"input"> & { icon?: LucideIcon; trailing?: ReactNode };

export function TextInput({ label, optional, error, help, className, icon: Icon, trailing, ...props }: TextInputProps) {
  const input = <input aria-invalid={!!error} className={`${Icon ? "pl-9" : ""} ${trailing ? "pr-10" : ""}`} {...props} />;

  return (
    <Field label={label} optional={optional} error={error} help={help} className={className}>
      {Icon || trailing ? (
        <span className="relative block">
          {Icon && <Icon aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />}
          {input}
          {trailing && <span className="absolute inset-y-0 right-1 flex items-center">{trailing}</span>}
        </span>
      ) : (
        input
      )}
    </Field>
  );
}
