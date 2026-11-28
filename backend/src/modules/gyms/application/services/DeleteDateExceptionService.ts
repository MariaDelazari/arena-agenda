import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { IDateExceptionRepository } from "@/modules/gyms/domain/repositories/IDateExceptionRepository";
import type { IGymRepository } from "@/modules/gyms/domain/repositories/IGymRepository";
import type { EnsureFutureBookingsFitService } from "./EnsureFutureBookingsFitService";
import type { FindGymByIdService } from "./FindGymByIdService";

interface IDependencies {
  gymRepository: IGymRepository;
  dateExceptionRepository: IDateExceptionRepository;
  auditEventRepository: IAuditEventRepository;
  findGymById: FindGymByIdService;
  ensureFutureBookingsFit: EnsureFutureBookingsFitService;
}

export class DeleteDateExceptionService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ adminId, gymId, exceptionId }: { adminId: string; gymId: string; exceptionId: string }): Promise<void> {
    const { gymRepository, dateExceptionRepository, auditEventRepository, findGymById, ensureFutureBookingsFit } = this.deps;

    await gymRepository.runInTransaction(async (manager) => {
      const { gym } = await findGymById.execute({ id: gymId, forUpdate: true }, manager);

      if (!(await dateExceptionRepository.delete(gymId, exceptionId, manager))) {
        throw new AppError("Exceção não encontrada.", 404);
      }

      await ensureFutureBookingsFit.execute({ gym }, manager);
      await auditEventRepository.create({ actorId: adminId, entityType: "gym", entityId: gymId, action: "EXCEPTION_DELETED" }, manager);
    });
  }
}
