import type { ComponentProps } from "react";

type IconButtonProps = ComponentProps<"button"> & { "aria-label": string; light?: boolean };

export function IconButton({ className = "", light = false, type = "button", ...props }: IconButtonProps) {
  const colors = light ? "text-white hover:bg-white/10" : "text-muted hover:bg-[#edf2e9] hover:text-forest";
  return (
    <button
      type={type}
      className={`inline-flex size-[34px] shrink-0 items-center justify-center rounded-lg ${colors} ${className}`}
      {...props}
    />
  );
}
