import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { IGymRepository } from "@/modules/gyms/domain/repositories/IGymRepository";
import type { IWeeklyHourRepository } from "@/modules/gyms/domain/repositories/IWeeklyHourRepository";
import { validateWindows } from "@/modules/gyms/domain/utils/schedule";
import type { IWeeklyHourDto } from "../dto/IWeeklyHourDto";
import type { EnsureFutureBookingsFitService } from "./EnsureFutureBookingsFitService";
import type { FindGymByIdService } from "./FindGymByIdService";

interface IDependencies {
  gymRepository: IGymRepository;
  weeklyHourRepository: IWeeklyHourRepository;
  auditEventRepository: IAuditEventRepository;
  findGymById: FindGymByIdService;
  ensureFutureBookingsFit: EnsureFutureBookingsFitService;
}

export class UpdateWeeklyHoursService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ adminId, gymId, hours }: { adminId: string; gymId: string; hours: IWeeklyHourDto[] }): Promise<void> {
    const { gymRepository, weeklyHourRepository, auditEventRepository, findGymById, ensureFutureBookingsFit } = this.deps;

    for (let day = 0; day < 7; day++) validateWindows(hours.filter((hour) => hour.weekday === day));

    await gymRepository.runInTransaction(async (manager) => {
      const { gym } = await findGymById.execute({ id: gymId, forUpdate: true }, manager);
      await weeklyHourRepository.replace(gymId, hours, manager);
      await ensureFutureBookingsFit.execute({ gym }, manager);
      await auditEventRepository.create({ actorId: adminId, entityType: "gym", entityId: gymId, action: "HOURS_UPDATED" }, manager);
    });
  }
}
