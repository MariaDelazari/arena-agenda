import type { WeeklyHour } from "../../../types";

export interface HorariosFormValues {
  hours: WeeklyHour[];
}

export interface ExcecaoFormValues {
  date: string;
  closed: boolean;
  opens: number;
  closes: number;
  reason: string;
}

export const SEMANA = [1, 2, 3, 4, 5, 6, 0];
