import type { EntityManager } from "typeorm";
import { AppError } from "@/shared/errors/AppError";
import type { IClientRepository } from "@/modules/clients/domain/repositories/IClientRepository";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { hasPermission } from "@/modules/permission_groups/domain/utils/hasPermission";

interface IRequest {
  actor: Express.Request["user"];
  clientId?: string | null;
}

export class ResolveReservationClientService {
  constructor(private readonly clientRepository: IClientRepository) {}

  async execute({ actor, clientId }: IRequest, manager: EntityManager): Promise<string | null> {
    if (clientId) {
      if (!hasPermission(actor, Permissions.AGENDAMENTOS_GERENCIAR)) {
        throw new AppError("Você não tem permissão para reservar em nome de outro cliente.", 403);
      }
      const client = await this.clientRepository.findById(clientId, manager);
      if (!client?.active) throw new AppError("Escolha um cliente ativo.", 400);
      return client.id;
    }

    const own = await this.clientRepository.findByPersonId(actor.personId, manager);
    return own?.active ? own.id : null;
  }
}
