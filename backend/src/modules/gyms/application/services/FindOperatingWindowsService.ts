import type { EntityManager } from "typeorm";
import { weekday } from "../../../../shared/utils/time";
import type { IDateExceptionRepository } from "../../domain/repositories/IDateExceptionRepository";
import type { IWeeklyHourRepository } from "../../domain/repositories/IWeeklyHourRepository";
import type { Window } from "../../domain/utils/schedule";

/** Períodos de funcionamento de uma data: a exceção, se houver, substitui a semana padrão. */
export class FindOperatingWindowsService {
  constructor(
    private readonly weeklyHourRepository: IWeeklyHourRepository,
    private readonly dateExceptionRepository: IDateExceptionRepository,
  ) {}

  async execute({ gymId, date }: { gymId: string; date: string }, manager?: EntityManager): Promise<Window[]> {
    const exception = await this.dateExceptionRepository.findByGymAndDate(gymId, date, manager);

    if (exception) return exception.closed ? [] : [{ opens: exception.opens!, closes: exception.closes! }];

    const hours = await this.weeklyHourRepository.findByGymAndWeekday(gymId, weekday(date), manager);
    return hours.map(({ opens, closes }) => ({ opens, closes }));
  }
}
