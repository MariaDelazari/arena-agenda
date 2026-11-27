import { AppError } from "../errors/AppError";

/** Datas são "YYYY-MM-DD" e horários, minutos desde 00:00 no fuso da aplicação (TZ). */

const pad = (value: number) => String(value).padStart(2, "0");

export function isValidDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;
}

/** "08:30" -> 510. Aceita somente minutos 00 e 30; "24:00" só quando permitido. */
export function parseTime(time: string, allowMidnight = false): number {
  if (!/^(?:[01]\d|2[0-3]):(?:00|30)$/.test(time) && !(allowMidnight && time === "24:00")) {
    throw new AppError("Escolha um horário com minutos 00 ou 30.", 400, "INVALID_TIME");
  }
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function formatTime(minute: number): string {
  return `${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`;
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** 0 = domingo. */
export function weekday(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function today(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Instante de uma data e minuto locais; 1440 é a meia-noite do dia seguinte. */
export function toInstant(date: string, minute: number): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day, 0, minute);
}
