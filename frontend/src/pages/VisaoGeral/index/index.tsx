import { ArrowRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "../../../components/Badge";
import { buttonClass } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { Loading } from "../../../components/Loading";
import { MetricCard } from "../../../components/MetricCard";
import { PageHeader } from "../../../components/PageHeader";
import { Panel, PanelHeading } from "../../../components/Panel";
import { dateLabel, timeRange } from "../../../utils/format";
import { actionLabel, metricCardsConfig } from "./metricCards.config";
import { useVisaoGeral } from "./useVisaoGeral";

export function VisaoGeral() {
  const { dashboard, upcoming, loading } = useVisaoGeral();
  const hasGyms = !!dashboard?.counts.gyms;

  return (
    <>
      <PageHeader title="Visão geral" subtitle="Indicadores, próximas reservas e últimas alterações." />
      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="mb-[27px] grid grid-cols-2 gap-[9px] md:gap-4 xl:grid-cols-4">
            {metricCardsConfig.map((config) => (
              <MetricCard key={config.key} label={config.label} icon={config.icon} value={dashboard?.counts[config.key] ?? "—"} />
            ))}
          </div>
          <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr] xl:gap-[22px]">
            <Panel>
              <PanelHeading
                title="Próximos agendamentos"
                action={
                  <Link className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest" to="/agendamentos">
                    Ver todos
                    <ArrowRight size={15} />
                  </Link>
                }
              />
              {upcoming.length ? (
                <div className="px-5 md:px-[23px]">
                  {upcoming.map((reservation) => (
                    <div key={reservation.id} className="flex items-center gap-[13px] border-b border-[#eef1e9] py-[22px] last:border-0">
                      <span className="flex min-w-[45px] flex-col items-center rounded-[9px] border border-[#e7eddd] bg-[#f3f6eb] px-[5px] py-[7px] text-[#546947]">
                        <strong className="text-xl leading-[1.15] font-semibold">{reservation.date.slice(8)}</strong>
                        <small className="text-[9px]">{dateLabel(reservation.date, { month: "short", day: undefined })}</small>
                      </span>
                      <div className="flex-1">
                        <strong className="text-xs">{reservation.title}</strong>
                        <p className="mt-[3px] mb-1.5 text-[11px] text-sage">
                          {reservation.gymName} · {reservation.userName}
                        </p>
                        <span className="flex items-center gap-1 text-[11px] text-sage">
                          <Clock3 size={13} />
                          {timeRange(reservation.starts, reservation.ends)}
                        </span>
                      </div>
                      <Badge tone="success" className="max-sm:hidden">
                        Confirmada
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty
                  bordered={false}
                  title="Nenhuma reserva confirmada"
                  description="As próximas reservas aparecem aqui."
                  action={
                    <Link className={buttonClass("secondary")} to="/agenda">
                      Consultar agenda
                      <ArrowRight size={16} />
                    </Link>
                  }
                />
              )}
            </Panel>
            <Panel>
              <PanelHeading
                title="Últimas alterações"
              />
              <div className="flex flex-col gap-[18px] px-[25px] py-[22px]">
                {dashboard?.recent.map((event, index) => (
                  <div key={index} className="flex gap-3">
                    <span className="mt-[5px] size-2 shrink-0 rounded-full border border-[#d6e0cb] bg-[#e6f1d5]" />
                    <div>
                      <strong className="text-xs font-[550]">{actionLabel[event.action] ?? event.action}</strong>
                      <p className="my-0.5 text-[11px] text-sage">{event.actorName}</p>
                      <time className="text-[11px] text-sage">
                        {new Date(event.createdAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                      </time>
                    </div>
                  </div>
                ))}
                {!dashboard?.recent.length && <p className="text-xs text-sage">Nenhuma atividade registrada.</p>}
              </div>
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
