import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { Client } from "@/modules/clients/domain/models/Client";
import type { IClientRepository } from "@/modules/clients/domain/repositories/IClientRepository";
import type { SavePersonService } from "@/modules/people/application/services/SavePersonService";
import type { CreateLoginService } from "@/modules/users/application/services/CreateLoginService";
import type { User } from "@/modules/users/domain/models/User";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import type { ICreateClientDto } from "../dto/IClientDto";
import { ClientStatus } from "@/modules/clients/domain/enums/ClientStatus";

interface IDependencies {
  clientRepository: IClientRepository;
  userRepository: IUserRepository;
  savePerson: SavePersonService;
  createLogin: CreateLoginService;
  auditEventRepository: IAuditEventRepository;
}

export class CreateClientService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ actorId, data }: { actorId?: string; data: ICreateClientDto }): Promise<{ client: Client; user: User | null }> {
    const { clientRepository, userRepository, savePerson, createLogin, auditEventRepository } = this.deps;

    return clientRepository.runInTransaction(async (manager) => {
      const person = await savePerson.execute({ data: data.person }, manager);
      if (await clientRepository.findByPersonId(person.id, manager)) throw new AppError("Esta pessoa já está cadastrada como cliente.", 409);

      const selfRegistered = !actorId;
      let user = await userRepository.findByPersonId(person.id, manager);
      if (!user && data.login) user = await createLogin.execute({ personId: person.id, ...data.login }, manager);
      if (user && selfRegistered) user = await userRepository.save(Object.assign(user, { active: false }), manager);

      const status = selfRegistered ? ClientStatus.PENDING : ClientStatus.APPROVED;
      const created = await clientRepository.create({ personId: person.id, team: data.team, status, active: !selfRegistered }, manager);
      await auditEventRepository.create(
        { actorId: actorId ?? user!.id, entityType: "person", entityId: person.id, action: actorId ? "CLIENT_CREATED" : "REGISTER" },
        manager,
      );
      return { client: (await clientRepository.findById(created.id, manager))!, user };
    });
  }
}
