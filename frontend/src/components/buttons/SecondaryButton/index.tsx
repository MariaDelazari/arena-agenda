import type { ComponentProps } from "react";
import { buttonClass } from "../shared/styles";

type SecondaryButtonProps = ComponentProps<"button"> & { small?: boolean; full?: boolean };

export function SecondaryButton({ small, full, className, type = "button", ...props }: SecondaryButtonProps) {
  return <button type={type} className={buttonClass("secondary", { small, full, className })} {...props} />;
}
