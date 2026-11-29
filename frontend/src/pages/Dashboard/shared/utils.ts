import type { DashboardNotice } from "../../../types";
import { formatDate, timeRange } from "../../../utils/format";

export type NoticeTone = "warning" | "info" | "success";

export interface NoticeView {
  tone: NoticeTone;
  title: string;
  description: string;
  link?: string;
}

const shortDate = (date: string) => formatDate(date).slice(0, 5);

export function describeNotice(notice: DashboardNotice): NoticeView {
  if (notice.type === "PENDING_CLIENTS") {
    return {
      tone: "warning",
      title: `${notice.count} ${notice.count === 1 ? "cadastro aguardando" : "cadastros aguardando"} aprovação`,
      description: "Pessoas que criaram conta pelo site e ainda não podem entrar.",
      link: "/clientes?situacao=pendente",
    };
  }
  if (notice.type === "NO_HOURS") {
    return {
      tone: "warning",
      title: `${notice.gymName} sem horário de funcionamento`,
      description: "Cadastre a jornada semanal para liberar reservas.",
      link: "/funcionamento",
    };
  }
  if (notice.type === "BLOCK") {
    return {
      tone: "info",
      title: notice.title,
      description: `${notice.gymName} · ${shortDate(notice.date)}, ${timeRange(notice.starts, notice.ends)}`,
      link: "/funcionamento",
    };
  }
  return notice.closed
    ? {
        tone: "warning",
        title: `${notice.gymName}: sem funcionamento em ${shortDate(notice.date)}`,
        description: notice.reason || "Data marcada como fechada.",
        link: "/funcionamento",
      }
    : {
        tone: "info",
        title: `${notice.gymName}: horário especial em ${shortDate(notice.date)}`,
        description: [timeRange(notice.opens!, notice.closes!), notice.reason].filter(Boolean).join(" · "),
        link: "/funcionamento",
      };
}

export function variation(total: number, previousTotal: number): number | null {
  return previousTotal ? (total - previousTotal) / previousTotal : null;
}
