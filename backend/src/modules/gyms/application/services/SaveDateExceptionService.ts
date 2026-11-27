import type { IAuditEventRepository } from "../../../audit/domain/repositories/IAuditEventRepository";
import type { IDateExceptionRepository } from "../../domain/repositories/IDateExceptionRepository";
import type { IGymRepository } from "../../domain/repositories/IGymRepository";
import { validateInterval } from "../../domain/utils/schedule";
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

/** Cria ou substitui a exceção de funcionamento de uma data (feriado, evento, horário especial). */
export class SaveDateExceptionService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ adminId, data }: { adminId: string; data: IDateExceptionDto }): Promise<void> {
    const { gymRepository, dateExceptionRepository, auditEventRepository, findGymById, ensureFutureBookingsFit } = this.deps;

    if (!data.closed) validateInterval(data.opens!, data.closes!);

    await gymRepository.runInTransaction(async (manager) => {
      const { gym } = await findGymById.execute({ id: data.gymId }, manager);
      await dateExceptionRepository.upsert(data, manager);
      await ensureFutureBookingsFit.execute({ gym }, manager);
      await auditEventRepository.create(
        { actorId: adminId, entityType: "gym", entityId: gym.id, action: "EXCEPTION_SAVED", details: { date: data.date } },
        manager,
      );
    });
  }
}
