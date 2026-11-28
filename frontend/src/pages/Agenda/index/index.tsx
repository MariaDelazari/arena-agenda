import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { buttonClass, SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { Panel } from "../../../components/Panel";
import { formatDate } from "../../../utils/format";
import { WeekGrid } from "../@components/WeekGrid";
import { type CellState, cellLabels, cellStyles } from "../shared/interface";
import { useAgenda } from "./useAgenda";

const LEGENDA: CellState[] = ["available", "mine", "occupied", "blocked", "unavailable", "closed"];

export function Agenda() {
  const { gyms, gym, days, rows, loading, weekStart, weekEnd, cellState, handleGymChange, handleWeekChange, handleBook } = useAgenda();

  return (
    <>
      <PageHeader icon={CalendarDays}
        title="Agenda"
        subtitle="Horários livres e ocupados da semana. Clique em um horário livre para reservar."
        actions={
          <Link className={buttonClass("primary")} to="/reservas/nova">
            <Plus size={16} />
            Nova reserva
          </Link>
        }
      />
      {!gym && !loading ? (
        <Panel>
          <Empty title="Nenhum ginásio disponível para reserva." />
        </Panel>
      ) : (
        <Panel>
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line p-3">
            <label className="w-full font-normal text-muted sm:w-80">
              Ginásio
              <select value={gym?.id ?? ""} onChange={(event) => handleGymChange(event.target.value)}>
                {gyms.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-center gap-2">
              <SecondaryButton small aria-label="Semana anterior" onClick={() => handleWeekChange(-7)}>
                <ChevronLeft size={16} />
              </SecondaryButton>
              <SecondaryButton small onClick={() => handleWeekChange(0)}>
                Semana atual
              </SecondaryButton>
              <SecondaryButton small aria-label="Próxima semana" onClick={() => handleWeekChange(7)}>
                <ChevronRight size={16} />
              </SecondaryButton>
              <span className="ml-1 font-medium">
                {formatDate(weekStart)} a {formatDate(weekEnd)}
              </span>
            </div>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 border-b border-line px-3 py-2.5 text-xs text-muted">
            {LEGENDA.map((state) => (
              <li key={state} className="flex items-center gap-1.5">
                <span className={`size-3.5 rounded-sm border border-line ${cellStyles[state]}`} />
                {cellLabels[state]}
              </li>
            ))}
          </ul>
          {loading ? (
            <Loading />
          ) : rows.length ? (
            <WeekGrid days={days} rows={rows} cellState={cellState} onBook={handleBook} />
          ) : (
            <Empty title="O ginásio não funciona nesta semana." />
          )}
        </Panel>
      )}
    </>
  );
}
