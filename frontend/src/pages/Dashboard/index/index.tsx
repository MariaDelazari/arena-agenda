import { LayoutDashboard } from "lucide-react";
import { Link } from "react-router-dom";
import { Empty } from "../../../components/Empty";
import { Loading } from "../../../components/Loading";
import { MetricCard } from "../../../components/MetricCard";
import { PageHeader } from "../../../components/PageHeader";
import { Panel, PanelHeading } from "../../../components/Panel";
import { Table } from "../../../components/Table";
import type { Dashboard as DashboardData, Reservation } from "../../../types";
import { formatDate, formatDateTime, timeRange } from "../../../utils/format";
import { actionLabel, entityLabel, metricCardsConfig } from "./metricCards.config";
import { useDashboard } from "./useDashboard";

type Atividade = DashboardData["recent"][number];

export function Dashboard() {
  const { dashboard, loading } = useDashboard();

  if (loading || !dashboard) return <Loading />;

  return (
    <>
      <PageHeader icon={LayoutDashboard} title="Dashboard" subtitle="Situação atual dos ginásios e das reservas." />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metricCardsConfig.map((config) => (
          <MetricCard key={config.key} label={config.label} icon={config.icon} value={dashboard.counts[config.key]} />
        ))}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <Panel>
          <PanelHeading
            title="Próximas reservas"
            action={
              <Link to="/reservas" className="text-primary hover:underline">
                Ver todas
              </Link>
            }
          />
          {dashboard.upcoming.length ? (
            <Table<Reservation>
              rows={dashboard.upcoming}
              rowKey={(reservation) => reservation.id}
              columns={[
                { title: "Data", render: (reservation) => formatDate(reservation.date), className: "whitespace-nowrap" },
                { title: "Horário", render: (reservation) => timeRange(reservation.starts, reservation.ends), className: "whitespace-nowrap" },
                { title: "Ginásio", render: (reservation) => reservation.gymName },
                { title: "Responsável", render: (reservation) => reservation.userName },
              ]}
            />
          ) : (
            <Empty title="Nenhuma reserva futura." />
          )}
        </Panel>
        <Panel>
          <PanelHeading title="Últimas alterações" />
          {dashboard.recent.length ? (
            <Table<Atividade>
              rows={dashboard.recent}
              rowKey={(event) => `${event.createdAt}-${event.action}-${event.actorName}`}
              columns={[
                { title: "Operação", render: (event) => actionLabel[event.action] ?? event.action },
                { title: "Registro", render: (event) => entityLabel[event.entityType] ?? event.entityType },
                { title: "Por", render: (event) => event.actorName },
                { title: "Quando", render: (event) => formatDateTime(event.createdAt), className: "whitespace-nowrap text-muted" },
              ]}
            />
          ) : (
            <Empty title="Nenhuma alteração registrada." />
          )}
        </Panel>
      </div>
    </>
  );
}
