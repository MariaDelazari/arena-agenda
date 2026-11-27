import type { EntityManager } from "typeorm";
import type { IWeeklyHourDto } from "../../application/dto/IWeeklyHourDto";
import type { WeeklyHour } from "../models/WeeklyHour";

export interface IWeeklyHourRepository {
  findByGym(gymId: string): Promise<WeeklyHour[]>;
  findByGymAndWeekday(gymId: string, weekday: number, manager?: EntityManager): Promise<WeeklyHour[]>;
  /** Substitui toda a semana do ginásio. */
  replace(gymId: string, hours: IWeeklyHourDto[], manager: EntityManager): Promise<void>;
}
