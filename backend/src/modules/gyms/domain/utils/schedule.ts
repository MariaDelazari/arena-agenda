import { AppError } from "@/shared/errors/AppError";
import { weekday } from "@/shared/utils/time";

export type Window = { opens: number; closes: number };

export const FULL_DAY: Window[] = [{ opens: 0, closes: 1440 }];

type WeeklyWindow = Window & { weekday: number };
type ExceptionWindow = { closed: boolean; opens: number | null; closes: number | null };

export function windowsForDate(date: string, weeklyHours: WeeklyWindow[], exception?: ExceptionWindow | null): Window[] {
  if (exception) return exception.closed ? [] : [{ opens: exception.opens!, closes: exception.closes! }];

  const day = weekday(date);
  return weeklyHours
    .filter((hour) => hour.weekday === day)
    .map(({ opens, closes }) => ({ opens, closes }))
    .sort((a, b) => a.opens - b.opens);
}

export function overlaps(a: { starts: number; ends: number }, b: { starts: number; ends: number }): boolean {
  return a.starts < b.ends && b.starts < a.ends;
}

export function validateInterval(starts: number, ends: number): void {
  if (![starts, ends].every((value) => Number.isInteger(value) && value % 30 === 0)) {
    throw new AppError("Início e término devem ter minutos 00 ou 30.", 400, "INVALID_TIME");
  }
  if (starts < 0 || ends > 1440 || ends <= starts) {
    throw new AppError("A duração deve ser positiva e terminar até 24:00.", 400, "INVALID_DURATION");
  }
}

export function validateWindows(windows: Window[]): void {
  windows.forEach((window) => validateInterval(window.opens, window.closes));
  windows.forEach((a, i) =>
    windows.slice(i + 1).forEach((b) => {
      if (overlaps({ starts: a.opens, ends: a.closes }, { starts: b.opens, ends: b.closes })) {
        throw new AppError("Os períodos de funcionamento não podem se sobrepor.", 400, "HOURS_OVERLAP");
      }
    }),
  );
}
