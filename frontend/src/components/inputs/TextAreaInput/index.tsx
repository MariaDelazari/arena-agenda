import type { ComponentProps } from "react";
import { Field, type FieldProps } from "../shared/Field";

type TextAreaInputProps = FieldProps & ComponentProps<"textarea">;

export function TextAreaInput({ label, optional, error, help, className, rows = 3, ...props }: TextAreaInputProps) {
  return (
    <Field label={label} optional={optional} error={error} help={help} className={className}>
      <textarea rows={rows} aria-invalid={!!error} {...props} />
    </Field>
  );
}
