import type { ComponentProps } from "react";
import { Field, type FieldProps } from "../shared/Field";

type SelectInputProps = FieldProps & ComponentProps<"select"> & { options: { value: string | number; label: string }[] };

export function SelectInput({ label, optional, error, help, className, options, ...props }: SelectInputProps) {
  return (
    <Field label={label} optional={optional} error={error} help={help} className={className}>
      <select aria-invalid={!!error} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
