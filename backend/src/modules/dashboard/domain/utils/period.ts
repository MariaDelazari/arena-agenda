import { addDays, today } from "@/shared/utils/time";
import type { BookingsPerDay, DashboardPeriod } from "../models/Dashboard";

const NOTICE_DAYS = 14;

export function calculatePeriod(now = new Date()): DashboardPeriod {
  const current = today(now);
  return {
    today: current,
    weekEnd: addDays(current, 6),
    previousStart: addDays(current, -7),
    previousEnd: addDays(current, -1),
    noticesEnd: addDays(current, NOTICE_DAYS - 1),
  };
}

export function listDates(start: string, end: string): string[] {
  const dates: string[] = [];
  for (let date = start; date <= end; date = addDays(date, 1)) dates.push(date);
  return dates;
}

export function fillDays(start: string, end: string, counts: BookingsPerDay[]): BookingsPerDay[] {
  const byDate = new Map(counts.map((item) => [item.date, item.count]));
  return listDates(start, end).map((date) => ({ date, count: byDate.get(date) ?? 0 }));
}
