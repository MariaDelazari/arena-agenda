import type { DateException } from "@/modules/gyms/domain/models/DateException";
import type { Gym } from "@/modules/gyms/domain/models/Gym";
import type { WeeklyHour } from "@/modules/gyms/domain/models/WeeklyHour";
import type { IDateExceptionRepository } from "@/modules/gyms/domain/repositories/IDateExceptionRepository";
import type { IWeeklyHourRepository } from "@/modules/gyms/domain/repositories/IWeeklyHourRepository";
import type { FindGymByIdService } from "./FindGymByIdService";

interface IResponse {
  gym: Gym;
  hours: WeeklyHour[];
  exceptions: DateException[];
}

export class FindGymScheduleService {
  constructor(
    private readonly findGymById: FindGymByIdService,
    private readonly weeklyHourRepository: IWeeklyHourRepository,
    private readonly dateExceptionRepository: IDateExceptionRepository,
  ) {}

  async execute({ id }: { id: string }): Promise<IResponse> {
    const { gym } = await this.findGymById.execute({ id });
    const [hours, exceptions] = await Promise.all([
      this.weeklyHourRepository.findByGym(id),
      this.dateExceptionRepository.findByGym(id),
    ]);
    return { gym, hours, exceptions };
  }
}
