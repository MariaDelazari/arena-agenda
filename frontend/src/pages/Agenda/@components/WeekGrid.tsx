import type { WeekDay } from "../../../types";
import { formatDate, formatWeekday } from "../../../utils/format";
import { formatTime, today } from "../../../utils/time";
import { type CellState, cellLabels, cellStyles } from "../shared/interface";

interface WeekGridProps {
  days: WeekDay[];
  rows: number[];
  cellState: (day: WeekDay, minute: number) => CellState;
  onBook: (date: string, minute: number) => void;
}

export function WeekGrid({ days, rows, cellState, onBook }: WeekGridProps) {
  const hoje = today();

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] table-fixed border-collapse text-xs">
        <thead>
          <tr>
            <th className="w-16 border-b border-line bg-page" />
            {days.map((day) => (
              <th
                key={day.date}
                className={`border-b border-l border-line px-2 py-2 font-semibold ${day.date === hoje ? "bg-primary-soft text-primary" : "bg-page"}`}
              >
                <span className="block capitalize">{formatWeekday(day.date, "short")}</span>
                <span className="font-normal text-muted">{formatDate(day.date).slice(0, 5)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((minute) => (
            <tr key={minute}>
              <th className="border-b border-line-soft px-2 text-right font-normal text-muted">{formatTime(minute)}</th>
              {days.map((day) => {
                const state = cellState(day, minute);
                const label = cellLabels[state];
                return (
                  <td key={day.date} className="h-7 border-b border-l border-line-soft p-0">
                    {state === "available" ? (
                      <button
                        type="button"
                        aria-label={`Reservar ${formatDate(day.date)} às ${formatTime(minute)}`}
                        onClick={() => onBook(day.date, minute)}
                        className={`size-full ${cellStyles.available}`}
                      />
                    ) : (
                      <div title={label} className={`flex size-full items-center px-1.5 ${cellStyles[state]}`}>
                        {(state === "mine" || state === "occupied" || state === "blocked") && <span className="truncate">{label}</span>}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
