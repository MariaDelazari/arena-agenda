import { useEffect, useMemo, useState } from "react";
import type { WeeklyHour, Window } from "../../../types";
import { SEMANA } from "../shared/interface";

export type Jornada = Record<number, Window[]>;

const DEFAULT_PERIOD: Window = { opens: 480, closes: 1080 };
const DAY_END = 1440;

const toJornada = (hours: WeeklyHour[]): Jornada =>
  Object.fromEntries(
    SEMANA.map((day) => [
      day,
      hours
        .filter((hour) => hour.weekday === day)
        .map(({ opens, closes }) => ({ opens, closes }))
        .sort((a, b) => a.opens - b.opens),
    ]),
  );

export const durationOf = (periods: Window[]) =>
  periods.reduce((total, { opens, closes }) => total + Math.max(0, closes - opens), 0);

export function isInvalidPeriod(periods: Window[], index: number): boolean {
  const { opens, closes } = periods[index];
  if (opens >= closes) return true;
  return periods.some((other, i) => i !== index && opens < other.closes && other.opens < closes);
}

export function useJornadaSemanal(hours: WeeklyHour[]) {
  const original = useMemo(() => toJornada(hours), [hours]);
  const [jornada, setJornada] = useState<Jornada>(original);

  useEffect(() => setJornada(original), [original]);

  const update = (day: number, periods: Window[]) => setJornada((current) => ({ ...current, [day]: periods }));

  const openDays = SEMANA.filter((day) => jornada[day].length > 0).length;
  const weeklyMinutes = SEMANA.reduce((total, day) => total + durationOf(jornada[day]), 0);
  const hasErrors = SEMANA.some((day) => jornada[day].some((_, index) => isInvalidPeriod(jornada[day], index)));

  return {
    jornada,
    openDays,
    weeklyMinutes,
    hasErrors,
    changed: JSON.stringify(jornada) !== JSON.stringify(original),
    toggleDay: (day: number, open: boolean) => update(day, open ? [DEFAULT_PERIOD] : []),
    addPeriod: (day: number) => {
      const last = jornada[day].at(-1);
      const opens = Math.min(last ? last.closes + 60 : DEFAULT_PERIOD.opens, DAY_END - 60);
      update(day, [...jornada[day], { opens, closes: Math.min(opens + 120, DAY_END) }]);
    },
    changePeriod: (day: number, index: number, period: Window) =>
      update(day, jornada[day].map((current, i) => (i === index ? period : current))),
    removePeriod: (day: number, index: number) => update(day, jornada[day].filter((_, i) => i !== index)),
    copyDay: (origin: number, targets: number[]) =>
      setJornada((current) => ({ ...current, ...Object.fromEntries(targets.map((day) => [day, current[origin].map((period) => ({ ...period }))])) })),
    discard: () => setJornada(original),
    toWeeklyHours: (): WeeklyHour[] => SEMANA.flatMap((day) => jornada[day].map((period) => ({ weekday: day, ...period }))),
  };
}

export type JornadaSemanalState = ReturnType<typeof useJornadaSemanal>;
