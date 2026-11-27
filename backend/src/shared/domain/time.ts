import { ensure } from "../errors/AppError";
export function isValidDate(date: string): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(date + "T00:00:00Z")) &&
    new Date(date + "T00:00:00Z").toISOString().slice(0, 10) === date
  );
}
export function parseTime(time: string, allowMidnight = false): number {
  ensure(
    /^(?:[01]\d|2[0-3]):(?:00|30)$/.test(time) ||
      (allowMidnight && time === "24:00"),
    "INVALID_TIME",
    "Escolha um horário com minutos 00 ou 30.",
  );
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
export function formatTime(minute: number): string {
  return `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
}
export function addDays(date: string, days: number): string {
  ensure(isValidDate(date), "INVALID_DATE", "Data inválida.");
  return new Date(Date.parse(date + "T00:00:00Z") + days * 86400000)
    .toISOString()
    .slice(0, 10);
}
export function weekday(date: string): number {
  return new Date(date + "T00:00:00Z").getUTCDay();
}
export function isTimezone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone }).format();
    return true;
  } catch {
    return false;
  }
}
function partsAt(
  epoch: number,
  zone: string,
): { date: string; minute: number; wall: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(epoch));
  const get = (key: string) => parts.find((p) => p.type === key)!.value;
  const date = `${get("year")}-${get("month")}-${get("day")}`;
  const minute = Number(get("hour")) * 60 + Number(get("minute"));
  return {
    date,
    minute,
    wall: Date.parse(date + "T00:00:00Z") + minute * 60000,
  };
}
export function localDate(now: number, zone: string): string {
  return partsAt(now, zone).date;
}
export function localToEpoch(
  date: string,
  minute: number,
  zone: string,
): number {
  ensure(
    isValidDate(date) &&
      Number.isInteger(minute) &&
      minute >= 0 &&
      minute <= 1440 &&
      isTimezone(zone),
    "INVALID_DATE",
    "Data, horário ou fuso inválido.",
  );
  if (minute === 1440) {
    date = addDays(date, 1);
    minute = 0;
  }
  const wall = Date.parse(date + "T00:00:00Z") + minute * 60000;
  const offsets = new Set<number>();
  for (const delta of [-86400000, -21600000, 0, 21600000, 86400000]) {
    const epoch = wall + delta;
    offsets.add(partsAt(epoch, zone).wall - epoch);
  }
  const matches = [...offsets]
    .map((offset) => wall - offset)
    .filter((epoch) => {
      const p = partsAt(epoch, zone);
      return p.date === date && p.minute === minute;
    });
  ensure(
    matches.length === 1,
    "TIMEZONE_TRANSITION",
    "Este horário é inexistente ou ambíguo devido à mudança de fuso. Escolha outro horário.",
  );
  return matches[0] / 1000;
}
