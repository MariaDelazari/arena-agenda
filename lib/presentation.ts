import { addDays, formatTime, isValidDate } from "../domain/time";
export function dateLabel(
  date: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    ...options,
  }).format(new Date(date + "T12:00:00Z"));
}
export function durationLabel(minutes: number): string {
  return minutes < 60
    ? `${minutes} min`
    : `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}min` : ""}`;
}
export function timeRange(starts: number, ends: number): string {
  return `${formatTime(starts)} — ${formatTime(ends)}${ends === 1440 ? " (dia seguinte)" : ""}`;
}
export function dateStrip(date: string): string[] {
  if (!isValidDate(date)) return [];
  return Array.from({ length: 7 }, (_, i) => addDays(date, i));
}
export const weekdays = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];
export const statusLabel = {
  CONFIRMED: "Confirmada",
  CANCELLED: "Cancelada",
  COMPLETED: "Concluída",
};
