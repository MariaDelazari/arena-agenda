import type { WeekDay } from "../../../types";
import { formatDate, formatWeekday } from "../../../utils/format";
import { formatTime, today } from "../../../utils/time";
import { blockStyles, type CellState, cellLabels, cellStyles } from "../shared/interface";

interface WeekGridProps {
  days: WeekDay[];
  rows: number[];
  cellState: (day: WeekDay, minute: number) => CellState;
  onBook: (date: string, minute: number) => void;
}

const SLOT = 30;

export function WeekGrid({ days, rows, cellState, onBook }: WeekGridProps) {
  const hoje = today();
  const firstRow = rows[0];
  const lastRow = rows[rows.length - 1] + SLOT;

  const renderCell = (day: WeekDay, minute: number) => {
    const item = day.occupied.find((occupied) => minute >= occupied.starts && minute < occupied.ends);

    if (item) {
      const starts = Math.max(item.starts, firstRow);
      if (minute !== starts) return null;

      const state = cellState(day, starts);
      const label = item.title ?? cellLabels[state];
      const range = `${formatTime(item.starts)}–${formatTime(item.ends)}`;
      return (
        <td key={day.date} rowSpan={(Math.min(item.ends, lastRow) - starts) / SLOT} className="relative border-b border-l border-line-soft p-0">
          <div title={`${label} · ${range}`} className={`absolute inset-0.5 overflow-hidden rounded px-2 py-1 leading-tight ${blockStyles[state]}`}>
            <span className="block truncate font-semibold">{label}</span>
            <span className="block truncate opacity-80">{range}</span>
          </div>
        </td>
      );
    }

    const state = cellState(day, minute);
    return (
      <td key={day.date} className="h-7 border-b border-l border-line-soft p-0">
        {state === "available" ? (
          <button
            type="button"
            aria-label={`Reservar ${formatDate(day.date)} às ${formatTime(minute)}`}
            title={`Reservar às ${formatTime(minute)}`}
            onClick={() => onBook(day.date, minute)}
            className={`size-full ${cellStyles.available}`}
          />
        ) : (
          <div title={cellLabels[state]} className={`size-full ${cellStyles[state]}`} />
        )}
      </td>
    );
  };

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-180 table-fixed border-collapse text-xs">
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
            <tr key={minute} className="h-7">
              <th className="border-b border-line-soft px-2 text-right align-top font-normal text-muted">{minute % 60 === 0 ? formatTime(minute) : ""}</th>
              {days.map((day) => renderCell(day, minute))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
