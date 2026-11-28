import type { ComponentProps, ReactNode } from "react";

type ChoiceChipProps = Omit<ComponentProps<"input">, "children"> & { children: ReactNode };

export function ChoiceChip({ children, className = "", type = "checkbox", ...props }: ChoiceChipProps) {
  return (
    <label
      className={`cursor-pointer flex-row items-center rounded-full border border-line bg-white px-4 py-1.5 font-medium text-ink select-none hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-white has-disabled:cursor-not-allowed has-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${className}`}
    >
      <input type={type} className="sr-only" {...props} />
      {children}
    </label>
  );
}
