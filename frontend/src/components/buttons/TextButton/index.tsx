import type { ComponentProps } from "react";

type TextButtonProps = ComponentProps<"button"> & { danger?: boolean };

export function TextButton({ className = "", danger = false, type = "button", ...props }: TextButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center gap-1 text-sm font-medium hover:underline ${danger ? "text-danger" : "text-primary"} ${className}`}
      {...props}
    />
  );
}
