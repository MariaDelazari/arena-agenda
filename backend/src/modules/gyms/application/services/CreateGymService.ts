import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { Gym } from "@/modules/gyms/domain/models/Gym";
import type { IGymRepository } from "@/modules/gyms/domain/repositories/IGymRepository";
import type { IGymDto } from "../dto/IGymDto";

export class CreateGymService {
  constructor(
    private readonly gymRepository: IGymRepository,
    private readonly auditEventRepository: IAuditEventRepository,
  ) {}

  async execute({ adminId, data }: { adminId: string; data: IGymDto }): Promise<{ gym: Gym }> {
    return this.gymRepository.runInTransaction(async (manager) => {
      const gym = await this.gymRepository.create(data, manager);
      await this.auditEventRepository.create({ actorId: adminId, entityType: "gym", entityId: gym.id, action: "CREATED" }, manager);
      return { gym };
    });
  }
}
