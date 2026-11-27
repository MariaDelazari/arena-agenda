import type { EntityManager } from "typeorm";
import type { IDateExceptionDto } from "../../application/dto/IDateExceptionDto";
import type { DateException } from "../models/DateException";

export interface IDateExceptionRepository {
  findByGym(gymId: string): Promise<DateException[]>;
  findByGymAndDate(gymId: string, date: string, manager?: EntityManager): Promise<DateException | null>;
  /** Cria ou substitui a exceção da data. */
  upsert(data: IDateExceptionDto, manager: EntityManager): Promise<void>;
  /** Retorna false se a exceção não existir. */
  delete(gymId: string, id: string, manager: EntityManager): Promise<boolean>;
}
