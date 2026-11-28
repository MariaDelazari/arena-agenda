import type { ComponentProps } from "react";
import { buttonClass } from "../shared/styles";

type PrimaryButtonProps = ComponentProps<"button"> & { small?: boolean; full?: boolean };

export function PrimaryButton({ small, full, className, type = "button", ...props }: PrimaryButtonProps) {
  return <button type={type} className={buttonClass("primary", { small, full, className })} {...props} />;
}
