import type { ComponentProps } from "react";
import { buttonClass } from "../shared/styles";

type DangerButtonProps = ComponentProps<"button"> & { small?: boolean; full?: boolean };

export function DangerButton({ small, full, className, type = "button", ...props }: DangerButtonProps) {
  return <button type={type} className={buttonClass("danger", { small, full, className })} {...props} />;
}
