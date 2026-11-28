import type { ComponentProps } from "react";
import { Field, type FieldProps } from "../shared/Field";

type TextInputProps = FieldProps & ComponentProps<"input">;

export function TextInput({ label, optional, error, help, className, ...props }: TextInputProps) {
  return (
    <Field label={label} optional={optional} error={error} help={help} className={className}>
      <input aria-invalid={!!error} {...props} />
    </Field>
  );
}
