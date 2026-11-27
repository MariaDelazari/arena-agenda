import type { WeeklyHour } from "../../domain/models/WeeklyHour";

export type IWeeklyHourDto = Pick<WeeklyHour, "weekday" | "opens" | "closes">;
