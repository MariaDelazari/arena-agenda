import type { EntityManager } from "typeorm";
import type { IDateExceptionDto } from "@/modules/gyms/application/dto/IDateExceptionDto";
import type { DateException } from "../models/DateException";

export interface IDateExceptionRepository {
  findByGym(gymId: string): Promise<DateException[]>;
  findByGymBetween(gymId: string, from: string, to: string, manager?: EntityManager): Promise<DateException[]>;
  findByGymAndDate(gymId: string, date: string, manager?: EntityManager): Promise<DateException | null>;
  upsert(data: IDateExceptionDto, manager: EntityManager): Promise<void>;
  delete(gymId: string, id: string, manager: EntityManager): Promise<boolean>;
}
