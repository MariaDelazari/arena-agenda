import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle: string;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <section className="mb-6 flex items-center justify-between gap-4 max-lg:flex-col max-lg:items-start">
      <div>
        <h1 className="text-2xl tracking-[-0.5px]">{title}</h1>
        <p className="mt-1 text-[13px] text-muted">{subtitle}</p>
      </div>
      {actions && <div className="flex items-center gap-2.5">{actions}</div>}
    </section>
  );
}
