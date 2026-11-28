import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { Gym } from "@/modules/gyms/domain/models/Gym";
import type { IGymRepository } from "@/modules/gyms/domain/repositories/IGymRepository";
import type { IGymDto } from "../dto/IGymDto";
import type { EnsureFutureBookingsFitService } from "./EnsureFutureBookingsFitService";
import type { FindGymByIdService } from "./FindGymByIdService";

interface IDependencies {
  gymRepository: IGymRepository;
  auditEventRepository: IAuditEventRepository;
  findGymById: FindGymByIdService;
  ensureFutureBookingsFit: EnsureFutureBookingsFitService;
}

export class UpdateGymService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ adminId, id, data }: { adminId: string; id: string; data: Partial<IGymDto> }): Promise<{ gym: Gym }> {
    const { gymRepository, auditEventRepository, findGymById, ensureFutureBookingsFit } = this.deps;

    return gymRepository.runInTransaction(async (manager) => {
      const { gym } = await findGymById.execute({ id, forUpdate: true }, manager);
      Object.assign(gym, data);
      await gymRepository.save(gym, manager);
      await ensureFutureBookingsFit.execute({ gym }, manager);
      await auditEventRepository.create({ actorId: adminId, entityType: "gym", entityId: id, action: "UPDATED" }, manager);
      return { gym };
    });
  }
}
