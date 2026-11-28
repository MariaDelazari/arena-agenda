export type ButtonVariant = "primary" | "secondary" | "subtle" | "danger" | "lime";

const base =
  "inline-flex items-center justify-center gap-[9px] rounded-[9px] border font-semibold whitespace-nowrap transition hover:enabled:-translate-y-px";

const variants: Record<ButtonVariant, string> = {
  primary: "border-transparent bg-forest text-white hover:enabled:bg-forest-hover",
  secondary: "border-[#dbe3d6] bg-white text-forest hover:enabled:bg-[#f1f5ed]",
  subtle: "border-transparent bg-[#f4f6f1] text-muted",
  danger: "border-transparent bg-danger text-white",
  lime: "border-transparent bg-lime text-forest-deep",
};

export function buttonClass(variant: ButtonVariant, { small = false, full = false, className = "" } = {}) {
  const size = small ? "min-h-9 px-[13px] py-[7px] text-xs" : "min-h-[43px] px-[17px] py-2.5 text-[13px]";
  return [base, variants[variant], size, full && "w-full", className].filter(Boolean).join(" ");
}
