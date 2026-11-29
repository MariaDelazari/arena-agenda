import { formatTime } from "./time";

const toDate = (date: string) => new Date(`${date}T12:00:00Z`);
const dateFormat = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", day: "2-digit", month: "2-digit", year: "numeric" });
const dateTimeFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

export function formatDate(date: string): string {
  return dateFormat.format(toDate(date));
}

export function formatWeekday(date: string, style: "long" | "short" = "long"): string {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", weekday: style }).format(toDate(date)).replace(".", "");
}

export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso));
}

export function durationLabel(minutes: number): string {
  if (minutes >= 1440 && minutes % 1440 === 0) {
    const days = minutes / 1440;
    return `${days} ${days === 1 ? "dia" : "dias"}`;
  }
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)}h${minutes % 60 ? `${minutes % 60}` : ""}`;
}

export function timeRange(starts: number, ends: number): string {
  return `${formatTime(starts)}–${formatTime(ends)}`;
}

export const weekdays = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
