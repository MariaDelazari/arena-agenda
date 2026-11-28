import type { ComponentProps, ReactNode } from "react";

export function Panel({ className = "", ...props }: ComponentProps<"section">) {
  return <section className={`overflow-hidden rounded-2xl border border-line bg-white ${className}`} {...props} />;
}

interface PanelHeadingProps {
  title: ReactNode;
  eyebrow?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function PanelHeading({ title, eyebrow, icon, action }: PanelHeadingProps) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#edf0e8] px-[26px] py-6 max-md:px-5">
      <div>
        {eyebrow && <span className="mb-[5px] block text-[11px] font-[650] tracking-[1.5px] text-[#65765b]">{eyebrow}</span>}
        <h2 className="flex items-center gap-2.5">
          {icon}
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

export function PanelBody({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`flex flex-col gap-[18px] px-[26px] py-6 max-md:px-5 ${className}`} {...props} />;
}

export function PanelFooter({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={`flex items-center justify-between gap-4 border-t border-line px-[26px] py-5 max-md:flex-wrap max-md:px-5 ${className}`}
      {...props}
    />
  );
}
