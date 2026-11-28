import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  actions?: ReactNode;
}

export function PageHeader({ eyebrow, title, subtitle, actions }: PageHeaderProps) {
  return (
    <section className="mb-[29px] flex items-center justify-between gap-5 max-lg:flex-col max-lg:items-start max-lg:gap-[17px]">
      <div>
        <div className="mb-2.5 text-[11px] font-[650] tracking-[1.5px] text-[#65765b]">{eyebrow}</div>
        <h1 className="max-xl:text-[27px] max-md:text-[29px] max-md:tracking-[-1px]">{title}</h1>
        <p className="mt-2.5 text-xs text-muted">{subtitle}</p>
      </div>
      {actions && <div className="flex items-center gap-2.5">{actions}</div>}
    </section>
  );
}
