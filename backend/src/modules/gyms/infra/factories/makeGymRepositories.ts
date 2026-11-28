import type { IDateExceptionRepository } from "@/modules/gyms/domain/repositories/IDateExceptionRepository";
import type { IGymRepository } from "@/modules/gyms/domain/repositories/IGymRepository";
import type { IWeeklyHourRepository } from "@/modules/gyms/domain/repositories/IWeeklyHourRepository";
import { TypeOrmDateExceptionRepository } from "../typeorm/repositories/TypeOrmDateExceptionRepository";
import { TypeOrmGymRepository } from "../typeorm/repositories/TypeOrmGymRepository";
import { TypeOrmWeeklyHourRepository } from "../typeorm/repositories/TypeOrmWeeklyHourRepository";

export function makeGymRepository(): IGymRepository {
  return new TypeOrmGymRepository();
}

export function makeWeeklyHourRepository(): IWeeklyHourRepository {
  return new TypeOrmWeeklyHourRepository();
}

export function makeDateExceptionRepository(): IDateExceptionRepository {
  return new TypeOrmDateExceptionRepository();
}
