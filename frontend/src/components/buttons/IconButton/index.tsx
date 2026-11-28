import type { ComponentProps } from "react";

type IconButtonProps = ComponentProps<"button"> & { "aria-label": string };

export function IconButton({ className = "", type = "button", ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      title={props["aria-label"]}
      className={`inline-flex size-8 shrink-0 items-center justify-center rounded text-muted hover:bg-page hover:text-ink ${className}`}
      {...props}
    />
  );
}
