import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { IconButton, PrimaryButton, SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { Segmented } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { MetricCard } from "../../../components/MetricCard";
import { PageHeader } from "../../../components/PageHeader";
import { Panel } from "../../../components/Panel";
import { formatDate, formatWeekday, timeRange } from "../../../utils/format";
import { today } from "../../../utils/time";
import { AgendaLista } from "../@components/agenda/AgendaLista";
import { AgendaMes } from "../@components/agenda/AgendaMes";
import { cellLabels, cellStyles, type CellState } from "../@components/agenda/cells";
import { TimeGrid } from "../@components/agenda/TimeGrid";
import { visoes } from "../shared/interface";
import { buildAgendaMetrics } from "./metricCards.config";
import { useAgendamentos } from "./useAgendamentos";

const LEGENDA: CellState[] = ["available", "mine", "occupied", "blocked", "unavailable", "closed"];

export function Agendamentos() {
  const agenda = useAgendamentos();
  const { visao, date, gymId, gyms, weekGym, dayGyms, week, summary, loading, title } = agenda;
  const isList = visao === "lista";
  const currentDay = today();

  const content = () => {
    if (loading) return <Loading />;
    if (visao === "mes") return <AgendaMes month={date} days={summary} onSelectDay={agenda.handleOpenDay} />;
    if (visao === "semana") {
      if (!weekGym) return <Empty title="Nenhum ginásio disponível para reserva." />;
      return (
        <TimeGrid
          columns={week.map((day) => ({
            key: day.date,
            title: <span className="capitalize">{formatWeekday(day.date, "short")}</span>,
            subtitle: formatDate(day.date).slice(0, 5),
            highlight: day.date === currentDay,
            date: day.date,
            hours: day.hours,
            occupied: day.occupied,
            minLeadMinutes: weekGym.minLeadMinutes,
            maxLeadDays: weekGym.maxLeadDays,
            onBook: (minute) => agenda.handleBook(weekGym.id, day.date, minute),
          }))}
        />
      );
    }
    if (!dayGyms.length) return <Empty title="Nenhum ginásio disponível para reserva." />;
    return (
      <TimeGrid
        minWidth={Math.max(dayGyms.length * 180, 480)}
        columns={dayGyms.map((gym) => ({
          key: gym.gymId,
          title: gym.name,
          subtitle: gym.hours.length ? gym.hours.map((window) => timeRange(window.opens, window.closes)).join(", ") : "Fechado",
          date,
          hours: gym.hours,
          occupied: gym.occupied,
          minLeadMinutes: gym.minLeadMinutes,
          maxLeadDays: gym.maxLeadDays,
          onBook: (minute) => agenda.handleBook(gym.gymId, date, minute),
        }))}
      />
    );
  };

  return (
    <>
      <PageHeader
        icon={CalendarDays}
        title="Agendamentos"
        subtitle="Reservas por dia, semana ou mês. Clique em um horário livre para reservar."
        actions={
          <PrimaryButton onClick={agenda.handleCreate}>
            <Plus size={16} />
            Novo agendamento
          </PrimaryButton>
        }
      />

      {!isList && (
        <div className="mb-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {buildAgendaMetrics(agenda.periodSummary, agenda.periodDays).map((card) => (
            <MetricCard key={card.key} label={card.label} value={card.value} icon={card.icon} tone={card.tone} />
          ))}
        </div>
      )}

      <Panel className={isList ? "mb-4" : ""}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <Segmented label="Visão da agenda" value={visao} options={visoes} onChange={agenda.handleVisaoChange} />
            {!isList && (
              <>
                <IconButton aria-label="Período anterior" onClick={agenda.handlePrevious}>
                  <ChevronLeft size={18} />
                </IconButton>
                <SecondaryButton small disabled={agenda.isCurrentPeriod} onClick={agenda.handleToday}>
                  Hoje
                </SecondaryButton>
                <IconButton aria-label="Próximo período" onClick={agenda.handleNext}>
                  <ChevronRight size={18} />
                </IconButton>
                <input type="date" aria-label="Ir para a data" className="w-40!" value={date} onChange={(event) => agenda.handleDateChange(event.target.value)} />
                <strong className="ml-1 text-base first-letter:uppercase">{title}</strong>
              </>
            )}
          </div>
          {!isList && (
            <select aria-label="Ginásio" className="sm:w-64!" value={visao === "semana" ? (weekGym?.id ?? "") : gymId} onChange={(event) => agenda.handleGymChange(event.target.value)}>
              {visao !== "semana" && <option value="">Todos os ginásios</option>}
              {gyms.map((gym) => (
                <option key={gym.id} value={gym.id}>
                  {gym.name}
                </option>
              ))}
            </select>
          )}
        </div>
        {!isList && (
          <>
            {visao !== "mes" && (
              <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-line-soft px-3 py-2.5 text-xs text-muted">
                {LEGENDA.map((state) => (
                  <li key={state} className="flex items-center gap-1.5">
                    <span className={`size-3.5 rounded-sm border border-line ${cellStyles[state]}`} />
                    {cellLabels[state]}
                  </li>
                ))}
              </ul>
            )}
            <div className="border-t border-line-soft">{content()}</div>
          </>
        )}
      </Panel>

      {isList && <AgendaLista />}
    </>
  );
}
