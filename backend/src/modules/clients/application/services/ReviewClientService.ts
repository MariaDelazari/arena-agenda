import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import { ClientStatus } from "@/modules/clients/domain/enums/ClientStatus";
import type { Client } from "@/modules/clients/domain/models/Client";
import type { IClientRepository } from "@/modules/clients/domain/repositories/IClientRepository";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";

interface IRequest {
  actorId: string;
  id: string;
  approve: boolean;
}

export class ReviewClientService {
  constructor(
    private readonly clientRepository: IClientRepository,
    private readonly userRepository: IUserRepository,
    private readonly auditEventRepository: IAuditEventRepository,
  ) {}

  async execute({ actorId, id, approve }: IRequest): Promise<{ client: Client }> {
    const client = await this.clientRepository.runInTransaction(async (manager) => {
      const current = await this.clientRepository.findById(id, manager);
      if (!current) throw new AppError("Cliente não encontrado.", 404);
      if (current.status === ClientStatus.APPROVED) throw new AppError("Este cadastro já foi aprovado.", 409);

      await this.clientRepository.save(Object.assign(current, { status: approve ? ClientStatus.APPROVED : ClientStatus.REJECTED, active: approve }), manager);
      const user = await this.userRepository.findByPersonId(current.personId, manager);
      if (user) await this.userRepository.save(Object.assign(user, { active: approve }), manager);

      await this.auditEventRepository.create(
        { actorId, entityType: "person", entityId: current.personId, action: approve ? "CLIENT_APPROVED" : "CLIENT_REJECTED" },
        manager,
      );
      return (await this.clientRepository.findById(id, manager))!;
    });

    return { client };
  }
}
