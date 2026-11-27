import type { IDateExceptionRepository } from "../../domain/repositories/IDateExceptionRepository";
import type { IGymRepository } from "../../domain/repositories/IGymRepository";
import type { IWeeklyHourRepository } from "../../domain/repositories/IWeeklyHourRepository";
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
