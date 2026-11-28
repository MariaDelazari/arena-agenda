import type { ReactNode } from "react";

interface EmptyProps {
  title: string;
  description: string;
  action?: ReactNode;
  bordered?: boolean;
}

export function Empty({ title, description, action, bordered = true }: EmptyProps) {
  return (
    <div
      className={`flex flex-col items-center rounded-2xl bg-white px-6 py-12 text-center ${bordered ? "border border-dashed border-[#dbe3d4]" : ""}`}
    >
      <h3>{title}</h3>
      <p className="mx-auto mt-2 mb-5 max-w-[390px] text-[13px] text-muted">{description}</p>
      {action}
    </div>
  );
}
