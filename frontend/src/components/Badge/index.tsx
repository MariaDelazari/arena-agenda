import type { ReactNode } from "react";

export type BadgeTone = "success" | "muted" | "info" | "warning" | "danger";

const tones: Record<BadgeTone, string> = {
  success: "bg-success-soft text-success",
  muted: "bg-page text-muted",
  info: "bg-info-soft text-info",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap ${tones[tone]}`}>{children}</span>;
}
