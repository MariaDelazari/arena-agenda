import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import type { IGymRepository } from "@/modules/gyms/domain/repositories/IGymRepository";
import type { FindGymByIdService } from "./FindGymByIdService";

interface IDependencies {
  gymRepository: IGymRepository;
  reservationRepository: IReservationRepository;
  auditEventRepository: IAuditEventRepository;
  findGymById: FindGymByIdService;
}

export class DeleteGymService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ adminId, id }: { adminId: string; id: string }): Promise<void> {
    const { gymRepository, reservationRepository, auditEventRepository, findGymById } = this.deps;

    await findGymById.execute({ id });

    if (await reservationRepository.existsByGym(id)) {
      throw new AppError("Este ginásio possui histórico. Use a inativação.", 409);
    }

    await gymRepository.runInTransaction(async (manager) => {
      await gymRepository.delete(id, manager);
      await auditEventRepository.create({ actorId: adminId, entityType: "gym", entityId: id, action: "DELETED" }, manager);
    });
  }
}
