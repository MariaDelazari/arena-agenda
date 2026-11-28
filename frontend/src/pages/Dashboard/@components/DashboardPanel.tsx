import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface DashboardPanelProps {
  title: string;
  icon: LucideIcon;
  link?: { to: string; label: string };
  children: ReactNode;
}

export function DashboardPanel({ title, icon: Icon, link, children }: DashboardPanelProps) {
  return (
    <section className="flex min-w-0 flex-col rounded-card bg-white shadow-card">
      <header className="flex items-center justify-between gap-3 border-b border-line-soft px-5 py-3.5">
        <h2 className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Icon size={16} />
          </span>
          {title}
        </h2>
        {link && (
          <Link to={link.to} className="font-medium text-primary hover:underline">
            {link.label}
          </Link>
        )}
      </header>
      <div className="flex-1 p-5">{children}</div>
    </section>
  );
}
