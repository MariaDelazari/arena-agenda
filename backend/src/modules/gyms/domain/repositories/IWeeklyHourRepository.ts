import type { EntityManager } from "typeorm";
import type { IWeeklyHourDto } from "@/modules/gyms/application/dto/IWeeklyHourDto";
import type { WeeklyHour } from "../models/WeeklyHour";

export interface IWeeklyHourRepository {
  findByGym(gymId: string, manager?: EntityManager): Promise<WeeklyHour[]>;
  findByGymAndWeekday(gymId: string, weekday: number, manager?: EntityManager): Promise<WeeklyHour[]>;
  replace(gymId: string, hours: IWeeklyHourDto[], manager: EntityManager): Promise<void>;
}
