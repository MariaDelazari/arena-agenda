import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { IDateExceptionRepository } from "@/modules/gyms/domain/repositories/IDateExceptionRepository";
import type { IGymRepository } from "@/modules/gyms/domain/repositories/IGymRepository";
import { validateInterval } from "@/modules/gyms/domain/utils/schedule";
import type { IDateExceptionDto } from "../dto/IDateExceptionDto";
import type { EnsureFutureBookingsFitService } from "./EnsureFutureBookingsFitService";
import type { FindGymByIdService } from "./FindGymByIdService";

interface IDependencies {
  gymRepository: IGymRepository;
  dateExceptionRepository: IDateExceptionRepository;
  auditEventRepository: IAuditEventRepository;
  findGymById: FindGymByIdService;
  ensureFutureBookingsFit: EnsureFutureBookingsFitService;
}

export class SaveDateExceptionService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ adminId, data }: { adminId: string; data: IDateExceptionDto }): Promise<void> {
    const { gymRepository, dateExceptionRepository, auditEventRepository, findGymById, ensureFutureBookingsFit } = this.deps;

    if (!data.closed) validateInterval(data.opens!, data.closes!);

    await gymRepository.runInTransaction(async (manager) => {
      const { gym } = await findGymById.execute({ id: data.gymId, forUpdate: true }, manager);
      await dateExceptionRepository.upsert(data, manager);
      await ensureFutureBookingsFit.execute({ gym }, manager);
      await auditEventRepository.create(
        { actorId: adminId, entityType: "gym", entityId: gym.id, action: "EXCEPTION_SAVED", details: { date: data.date } },
        manager,
      );
    });
  }
}
