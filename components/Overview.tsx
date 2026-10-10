"use client";
import {
  ArrowRight,
  CalendarCheck2,
  Clock3,
  ShieldCheck,
  Users,
  Warehouse,
} from "lucide-react";
import { useResource } from "../lib/hooks";
import { dateLabel, timeRange } from "../lib/presentation";
import type { Entry } from "../lib/types";
import { Alert, CourtMark, Empty, Loading, PageHeader } from "./ui";
type OverviewData = {
  counts: { gyms: number; users: number; bookings: number; blocks: number };
  recent: {
    action: string;
    entity_type: string;
    created_at: number;
    actor_name: string;
  }[];
};
export function Overview({
  onGyms,
  onBook,
  onEntries,
}: {
  onGyms: () => void;
  onBook: () => void;
  onEntries: () => void;
}) {
  const overview = useResource<OverviewData>("overview");
  const bookings = useResource<Entry[]>("bookings?status=CONFIRMED");
  const metrics = [
    { key: "gyms", label: "Ginásios ativos", icon: Warehouse },
    {
      key: "bookings",
      label: "Reservas em andamento ou futuras",
      icon: CalendarCheck2,
    },
    { key: "users", label: "Usuários ativos", icon: Users },
    {
      key: "blocks",
      label: "Bloqueios em andamento ou futuros",
      icon: ShieldCheck,
    },
  ] as const;
  const actionLabel: Record<string, string> = {
    REGISTER: "Cadastro de conta",
    CREATED: "Novo registro",
    UPDATED: "Registro atualizado",
    HOURS_UPDATED: "Funcionamento atualizado",
    EXCEPTION_SAVED: "Exceção de funcionamento",
    EXCEPTION_DELETED: "Exceção removida",
    CANCELLED: "Agendamento cancelado",
    PROFILE_UPDATED: "Perfil atualizado",
    ACCESS_UPDATED: "Permissões alteradas",
    PASSWORD_CHANGED: "Senha alterada",
    DELETED: "Registro excluído",
  };
  const next = bookings.data
    ?.slice()
    .sort((a, b) => a.startEpoch - b.startEpoch)
    .slice(0, 4);
  return (
    <>
      <PageHeader
        eyebrow="VISÃO GERAL / OPERAÇÃO"
        title="Tudo em dia para o próximo jogo."
        description="Acompanhe os espaços e os agendamentos da sua operação."
      />
      <Alert message={overview.error || bookings.error} />
      <div className="overview-banner">
        <div>
          <span className="pill lime">SUA OPERAÇÃO, EM MOVIMENTO</span>
          <h2>
            Organização fora da quadra.
            <br />
            Mais esporte dentro dela.
          </h2>
          <p>
            Configure os espaços, acompanhe a agenda e mantenha cada horário bem
            definido.
          </p>
          <button
            className="button lime-button"
            onClick={overview.data?.counts.gyms ? onBook : onGyms}
          >
            {overview.data?.counts.gyms
              ? "Consultar disponibilidade"
              : "Cadastrar primeiro ginásio"}
            <ArrowRight size={17} />
          </button>
        </div>
        <div className="banner-court" aria-hidden="true">
          <CourtMark />
        </div>
      </div>
      {overview.loading ? (
        <Loading />
      ) : (
        <div className="metrics-grid">
          {metrics.map(({ key, label, icon: Icon }) => (
            <div className="metric" key={key}>
              <div className="metric-top">
                <span>{label}</span>
                <span className="metric-icon">
                  <Icon size={19} />
                </span>
              </div>
              <strong>{overview.data?.counts[key] ?? "—"}</strong>
              <span className="metric-caption">
                Registros reais da operação
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="overview-grid">
        <section className="panel">
          <div className="panel-heading">
            <h2>Próximos agendamentos</h2>
            <button className="text-button" onClick={onEntries}>
              Ver todos
              <ArrowRight size={15} />
            </button>
          </div>
          {bookings.loading ? (
            <Loading />
          ) : next?.length ? (
            <div className="upcoming-list">
              {next.map((e) => (
                <div className="upcoming-item" key={e.id}>
                  <span className="calendar-tile">
                    <strong>{e.date.slice(8)}</strong>
                    <small>
                      {dateLabel(e.date, { month: "short", day: undefined })}
                    </small>
                  </span>
                  <div>
                    <strong>{e.title}</strong>
                    <p>
                      {e.gymName} · {e.userName}
                    </p>
                    <span>
                      <Clock3 size={13} />
                      {timeRange(e.starts, e.ends)}
                    </span>
                  </div>
                  <span className="badge success">Confirmada</span>
                </div>
              ))}
            </div>
          ) : (
            <Empty
              title="A próxima partida pode ser a primeira."
              description="As reservas confirmadas aparecerão aqui."
              action={
                <button className="button secondary" onClick={onBook}>
                  Consultar agenda
                  <ArrowRight size={16} />
                </button>
              }
            />
          )}
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2>Atividade recente</h2>
            <span className="live-dot">Atualizada</span>
          </div>
          <div className="activity-list">
            {overview.data?.recent.map((r, i) => (
              <div className="activity" key={i}>
                <span className="activity-dot" />
                <div>
                  <strong>{actionLabel[r.action] ?? r.action}</strong>
                  <p>{r.actor_name}</p>
                  <time>
                    {new Date(r.created_at).toLocaleString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                </div>
              </div>
            ))}
            {!overview.data?.recent.length && (
              <p className="field-help">Nenhuma atividade registrada.</p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
