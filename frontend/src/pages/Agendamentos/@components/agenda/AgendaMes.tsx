import type { DaySummary } from "../../../../types";
import { addDays, endOfMonth, startOfMonth, startOfWeek, today } from "../../../../utils/time";

const WEEKDAY_LABELS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

interface AgendaMesProps {
  month: string;
  days: DaySummary[];
  onSelectDay: (date: string) => void;
}

export function AgendaMes({ month, days, onSelectDay }: AgendaMesProps) {
  const first = startOfWeek(startOfMonth(month));
  const last = endOfMonth(month);
  const summary = new Map(days.map((day) => [day.date, day]));
  const cells: string[] = [];
  for (let date = first; date <= last || cells.length % 7; date = addDays(date, 1)) cells.push(date);
  const current = today();

  return (
    <div className="relative overflow-x-auto">
      <div className="grid min-w-160 grid-cols-7 border-t border-l border-line-soft">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="border-r border-b border-line-soft bg-page px-2 py-2 text-center text-xs font-semibold text-muted">
            {label}
          </div>
        ))}
        {cells.map((date) => {
          const day = summary.get(date);
          const inMonth = date.slice(0, 7) === month.slice(0, 7);
          const isToday = date === current;
          return (
            <button
              type="button"
              key={date}
              onClick={() => onSelectDay(date)}
              className={`flex min-h-24 flex-col items-start gap-1 border-r border-b border-line-soft p-2 text-left transition-colors hover:bg-primary-soft/60 ${inMonth ? "bg-white" : "bg-page opacity-60"}`}
            >
              <span className={`flex size-7 items-center justify-center rounded-full text-sm font-semibold ${isToday ? "bg-primary text-white" : ""}`}>
                {Number(date.slice(8))}
              </span>
              {day?.bookings ? (
                <span className="rounded-md bg-primary-soft px-1.5 py-0.5 text-xs font-medium text-primary">
                  {day.bookings} {day.bookings === 1 ? "reserva" : "reservas"}
                </span>
              ) : null}
              {day?.blocks ? (
                <span className="rounded-md bg-warning-soft px-1.5 py-0.5 text-xs font-medium text-warning">
                  {day.blocks} {day.blocks === 1 ? "bloqueio" : "bloqueios"}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
