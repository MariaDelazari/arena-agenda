import type { ReactNode } from "react";
import { CourtMark } from "../CourtMark";

interface EmptyProps {
  title: string;
  description: string;
  action?: ReactNode;
  bordered?: boolean;
}

export function Empty({ title, description, action, bordered = true }: EmptyProps) {
  return (
    <div
      className={`flex min-h-[270px] flex-col items-center rounded-2xl bg-white px-6 py-[55px] text-center ${bordered ? "border border-dashed border-[#dbe3d4]" : ""}`}
    >
      <div className="mb-5 rounded-2xl bg-moss p-[15px] text-[#75936c]">
        <CourtMark />
      </div>
      <h3 className="text-[17px]">{title}</h3>
      <p className="mx-auto mt-[9px] mb-5 max-w-[390px] text-[13px] leading-[1.7] text-muted">{description}</p>
      {action}
    </div>
  );
}
