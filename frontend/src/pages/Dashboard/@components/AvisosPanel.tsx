import { Bell, CircleCheck, Info, type LucideIcon, TriangleAlert } from "lucide-react";
import { Link } from "react-router-dom";
import type { DashboardNotice } from "../../../types";
import { describeNotice, type NoticeTone } from "../shared/utils";
import { DashboardPanel } from "./DashboardPanel";

const toneStyles: Record<NoticeTone, { box: string; icon: string; Icon: LucideIcon }> = {
  warning: { box: "border-warning/25 bg-warning-soft", icon: "text-warning", Icon: TriangleAlert },
  info: { box: "border-info/20 bg-info-soft", icon: "text-info", Icon: Info },
  success: { box: "border-success/20 bg-success-soft", icon: "text-success", Icon: CircleCheck },
};

function NoticeItem({ tone, title, description, link }: { tone: NoticeTone; title: string; description: string; link?: string }) {
  const { box, icon, Icon } = toneStyles[tone];
  const content = (
    <>
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg bg-white ${icon}`}>
        <Icon size={18} />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold">{title}</span>
        <span className="block text-muted">{description}</span>
      </span>
    </>
  );
  const className = `flex items-center gap-3 rounded-card border p-3 ${box}`;

  return link ? (
    <Link to={link} className={`${className} transition-transform hover:-translate-y-0.5`}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

export function AvisosPanel({ notices }: { notices: DashboardNotice[] }) {
  return (
    <DashboardPanel title="Avisos e pendências" icon={Bell}>
      <div className="flex flex-col gap-2.5">
        {notices.length ? (
          notices.map((notice, index) => <NoticeItem key={index} {...describeNotice(notice)} />)
        ) : (
          <NoticeItem tone="success" title="Tudo em ordem" description="Nenhum fechamento, bloqueio ou pendência nos próximos dias." />
        )}
      </div>
    </DashboardPanel>
  );
}
