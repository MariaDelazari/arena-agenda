import type { ReactNode } from "react";

export type BadgeTone = "success" | "muted" | "blue";

const tones: Record<BadgeTone, string> = {
  success: "bg-[#e8f3e8] text-[#277154]",
  muted: "bg-[#eef0ec] text-[#7a817c]",
  blue: "bg-[#eaf2f8] text-[#45769a]",
};

export function Badge({ tone, children, className = "" }: { tone: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[5px] rounded-md px-[9px] py-1 text-[11px] font-semibold whitespace-nowrap ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
