import type { ComponentProps } from "react";

type TextButtonProps = ComponentProps<"button"> & { danger?: boolean };

export function TextButton({ className = "", danger = false, type = "button", ...props }: TextButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center gap-1.5 py-[5px] text-xs font-semibold ${danger ? "text-[#a1443d]" : "text-forest"} ${className}`}
      {...props}
    />
  );
}
