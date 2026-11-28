import type { ComponentProps } from "react";
import { buttonClass } from "../shared/styles";

type SubtleButtonProps = ComponentProps<"button"> & { small?: boolean; full?: boolean };

export function SubtleButton({ small, full, className, type = "button", ...props }: SubtleButtonProps) {
  return <button type={type} className={buttonClass("subtle", { small, full, className })} {...props} />;
}
