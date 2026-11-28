import type { ReactNode } from "react";
import type { OccupiedSlot, Window } from "../../../../types";
import { formatDate } from "../../../../utils/format";
import { formatTime, toLocalDate } from "../../../../utils/time";
import { blockStyles, type CellState, cellLabels, cellStyles } from "./cells";

export interface GridColumn {
  key: string;
  title: ReactNode;
  subtitle?: ReactNode;
  highlight?: boolean;
  date: string;
  hours: Window[];
  occupied: OccupiedSlot[];
  minLeadMinutes: number;
  maxLeadDays: number;
  onBook: (minute: number) => void;
}

const SLOT = 30;
const DEFAULT_RANGE = { first: 8 * 60, last: 22 * 60 };

export function gridRows(columns: GridColumn[]): number[] {
  const windows = columns.flatMap((column) => [...column.hours, ...column.occupied.map(({ starts, ends }) => ({ opens: starts, closes: ends }))]);
  const first = windows.length ? Math.min(...windows.map((window) => window.opens)) : DEFAULT_RANGE.first;
  const last = windows.length ? Math.max(...windows.map((window) => window.closes)) : DEFAULT_RANGE.last;
  return Array.from({ length: (last - first) / SLOT }, (_, index) => first + index * SLOT);
}

function cellState(column: GridColumn, minute: number, now: number): CellState {
  if (!column.hours.some((window) => minute >= window.opens && minute < window.closes)) return "closed";
  const startsAt = toLocalDate(column.date, minute).getTime();
  const tooSoon = startsAt < now + column.minLeadMinutes * 60_000;
  const tooLate = startsAt > now + column.maxLeadDays * 86_400_000;
  return tooSoon || tooLate ? "unavailable" : "available";
}

const occupiedState = (slot: OccupiedSlot): CellState => (slot.kind === "BLOCK" ? "blocked" : slot.mine ? "mine" : "occupied");

export function TimeGrid({ columns, minWidth = 720 }: { columns: GridColumn[]; minWidth?: number }) {
  const rows = gridRows(columns);
  const firstRow = rows[0];
  const lastRow = rows[rows.length - 1] + SLOT;
  const now = Date.now();

  const renderCell = (column: GridColumn, minute: number) => {
    const slot = column.occupied.find((item) => minute >= item.starts && minute < item.ends);

    if (slot) {
      const starts = Math.max(slot.starts, firstRow);
      if (minute !== starts) return null;
      const state = occupiedState(slot);
      const label = slot.title ?? cellLabels[state];
      const range = `${formatTime(slot.starts)}–${formatTime(slot.ends)}`;
      return (
        <td key={column.key} rowSpan={(Math.min(slot.ends, lastRow) - starts) / SLOT} className="relative border-b border-l border-line-soft p-0">
          <div title={`${label} · ${range}`} className={`absolute inset-0.5 overflow-hidden rounded-md px-2 py-1 leading-tight ${blockStyles[state]}`}>
            <span className="block truncate font-semibold">{label}</span>
            <span className="block truncate opacity-80">{range}</span>
          </div>
        </td>
      );
    }

    const state = cellState(column, minute, now);
    return (
      <td key={column.key} className="h-7 border-b border-l border-line-soft p-0">
        {state === "available" ? (
          <button
            type="button"
            aria-label={`Reservar ${formatDate(column.date)} às ${formatTime(minute)}`}
            title={`Reservar às ${formatTime(minute)}`}
            onClick={() => column.onBook(minute)}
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
      <table className="w-full table-fixed border-collapse text-xs" style={{ minWidth }}>
        <thead>
          <tr>
            <th className="w-16 border-b border-line bg-page" />
            {columns.map((column) => (
              <th
                key={column.key}
                className={`border-b border-l border-line px-2 py-2 font-semibold ${column.highlight ? "bg-primary-soft text-primary" : "bg-page"}`}
              >
                <span className="block truncate">{column.title}</span>
                {column.subtitle && <span className="block truncate font-normal text-muted">{column.subtitle}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((minute) => (
            <tr key={minute} className="h-7">
              <th className="border-b border-line-soft px-2 text-right align-top font-normal text-muted">{minute % 60 === 0 ? formatTime(minute) : ""}</th>
              {columns.map((column) => renderCell(column, minute))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
