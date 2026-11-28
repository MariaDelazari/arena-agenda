import { LayoutDashboard, RefreshCw } from "lucide-react";
import { SecondaryButton } from "../../../components/buttons";
import { Loading } from "../../../components/Loading";
import { MetricCard } from "../../../components/MetricCard";
import { PageHeader } from "../../../components/PageHeader";
import { Panel } from "../../../components/Panel";
import type { Dashboard as DashboardData } from "../../../types";
import { AvisosPanel } from "../@components/AvisosPanel";
import { OcupacaoPanel } from "../@components/OcupacaoPanel";
import { ReservasHojePanel } from "../@components/ReservasHojePanel";
import { ReservasSemanaPanel } from "../@components/ReservasSemanaPanel";
import { buildMetricCards } from "./metricCards.config";
import { useDashboard } from "./useDashboard";

function DashboardContent({ dashboard }: { dashboard: DashboardData }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {buildMetricCards(dashboard.metrics).map((card) => (
          <MetricCard key={card.key} label={card.label} value={card.value} icon={card.icon} tone={card.tone} />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[7fr_5fr]">
        <ReservasHojePanel reservations={dashboard.today} />
        <AvisosPanel notices={dashboard.notices} />
      </div>
      <div className="grid gap-4 xl:grid-cols-[7fr_5fr]">
        <ReservasSemanaPanel week={dashboard.week} today={dashboard.period.today} />
        <OcupacaoPanel occupancy={dashboard.occupancy} />
      </div>
    </div>
  );
}

export function Dashboard() {
  const { dashboard, loading, reload } = useDashboard();

  return (
    <>
      <PageHeader
        icon={LayoutDashboard}
        title="Dashboard"
        subtitle="Visão geral dos ginásios com as reservas de hoje e da semana."
        actions={
          <SecondaryButton disabled={loading} onClick={() => void reload()}>
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Atualizar
          </SecondaryButton>
        }
      />
      {dashboard ? (
        <DashboardContent dashboard={dashboard} />
      ) : (
        <Panel>
          <Loading />
        </Panel>
      )}
    </>
  );
}
