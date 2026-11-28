import type { ComponentProps, ReactNode } from "react";

export function Panel({ className = "", ...props }: ComponentProps<"section">) {
  return <section className={`min-w-0 rounded-card bg-white shadow-card ${className}`} {...props} />;
}

export function PanelHeading({ title, action }: { title: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line-soft px-5 py-3.5">
      <h2>{title}</h2>
      {action}
    </div>
  );
}

export function PanelBody({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`flex flex-col gap-4 p-5 ${className}`} {...props} />;
}

export function PanelFooter({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`flex flex-wrap items-center justify-between gap-3 border-t border-line-soft px-5 py-3 ${className}`} {...props} />;
}
