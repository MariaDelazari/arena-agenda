import type { WeeklyHour } from "@/modules/gyms/domain/models/WeeklyHour";

export type IWeeklyHourDto = Pick<WeeklyHour, "weekday" | "opens" | "closes">;
