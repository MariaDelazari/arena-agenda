import type { EntityManager } from "typeorm";
import type { IDateExceptionRepository } from "@/modules/gyms/domain/repositories/IDateExceptionRepository";
import type { IWeeklyHourRepository } from "@/modules/gyms/domain/repositories/IWeeklyHourRepository";
import { type Window, windowsForDate } from "@/modules/gyms/domain/utils/schedule";
import { weekday } from "@/shared/utils/time";

export class FindOperatingWindowsService {
  constructor(
    private readonly weeklyHourRepository: IWeeklyHourRepository,
    private readonly dateExceptionRepository: IDateExceptionRepository,
  ) {}

  async execute({ gymId, date }: { gymId: string; date: string }, manager?: EntityManager): Promise<Window[]> {
    const exception = await this.dateExceptionRepository.findByGymAndDate(gymId, date, manager);
    if (exception) return windowsForDate(date, [], exception);

    const hours = await this.weeklyHourRepository.findByGymAndWeekday(gymId, weekday(date), manager);
    return windowsForDate(date, hours);
  }

  async executeRange({ gymId, from, to }: { gymId: string; from: string; to: string }, manager?: EntityManager): Promise<(date: string) => Window[]> {
    const hours = await this.weeklyHourRepository.findByGym(gymId, manager);
    const exceptions = await this.dateExceptionRepository.findByGymBetween(gymId, from, to, manager);
    const exceptionByDate = new Map(exceptions.map((exception) => [exception.date, exception]));

    return (date) => windowsForDate(date, hours, exceptionByDate.get(date));
  }
}
