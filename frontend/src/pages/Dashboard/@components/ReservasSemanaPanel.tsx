import { TrendingUp } from "lucide-react";
import type { Dashboard } from "../../../types";
import { formatWeekday } from "../../../utils/format";
import { variation } from "../shared/utils";
import { DashboardPanel } from "./DashboardPanel";

const MIN_HEIGHT = 3;

function VariationTag({ total, previousTotal }: { total: number; previousTotal: number }) {
  const value = variation(total, previousTotal);
  if (value === null) return <span className="rounded-full bg-page px-2.5 py-1 text-xs text-muted">Sem reservas nos 7 dias anteriores</span>;

  const up = value >= 0;
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${up ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
      {up ? "+" : ""}
      {Math.round(value * 100)}% vs. 7 dias anteriores
    </span>
  );
}

export function ReservasSemanaPanel({ week, today }: { week: Dashboard["week"]; today: string }) {
  const highest = Math.max(...week.days.map((day) => day.count), 0);

  return (
    <DashboardPanel title="Reservas nos próximos 7 dias" icon={TrendingUp} link={{ to: "/agendamentos?visao=lista", label: "Ver reservas" }}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-muted">Reservas confirmadas</span>
          <strong className="block text-3xl leading-tight font-semibold">{week.total}</strong>
        </div>
        <VariationTag total={week.total} previousTotal={week.previousTotal} />
      </div>
      <div className="flex h-52 items-end justify-between gap-2.5">
        {week.days.map((day) => {
          const height = highest ? Math.max((day.count / highest) * 100, MIN_HEIGHT) : MIN_HEIGHT;
          const isToday = day.date === today;
          return (
            <div key={day.date} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-xs font-semibold text-muted">{day.count || "—"}</span>
              <div
                title={`${day.count} reserva(s)`}
                style={{ height: `${height}%` }}
                className={`w-full max-w-12 rounded-t-lg rounded-b-sm transition-transform group-hover:-translate-y-1 ${
                  day.count ? (isToday ? "bg-linear-to-b from-primary to-primary-deep" : "bg-linear-to-b from-primary/70 to-primary") : "bg-line-soft"
                }`}
              />
              <span className={`text-xs capitalize ${isToday ? "font-semibold text-primary" : "text-muted"}`}>{isToday ? "Hoje" : formatWeekday(day.date, "short")}</span>
            </div>
          );
        })}
      </div>
    </DashboardPanel>
  );
}
