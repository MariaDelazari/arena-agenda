export type ButtonVariant = "primary" | "secondary" | "danger";

const variants: Record<ButtonVariant, string> = {
  primary: "border-primary bg-primary text-white hover:enabled:bg-primary-hover",
  secondary: "border-line bg-white text-ink hover:enabled:bg-page",
  danger: "border-danger bg-danger text-white hover:enabled:opacity-90",
};

export function buttonClass(variant: ButtonVariant, { small = false, full = false, className = "" } = {}) {
  const size = small ? "h-8 px-3 text-xs" : "h-9 px-4 text-sm";
  return [
    "inline-flex items-center justify-center gap-2 rounded-lg border font-medium whitespace-nowrap",
    variants[variant],
    size,
    full && "w-full",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}
