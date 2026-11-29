import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { ISessionRepository } from "@/modules/auth/domain/repositories/ISessionRepository";
import type { Client } from "@/modules/clients/domain/models/Client";
import type { IClientRepository } from "@/modules/clients/domain/repositories/IClientRepository";
import type { IEmployeeRepository } from "@/modules/employees/domain/repositories/IEmployeeRepository";
import type { SavePersonService } from "@/modules/people/application/services/SavePersonService";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import type { IUpdateClientDto } from "../dto/IClientDto";
import { ClientStatus } from "@/modules/clients/domain/enums/ClientStatus";

interface IDependencies {
  clientRepository: IClientRepository;
  employeeRepository: IEmployeeRepository;
  userRepository: IUserRepository;
  sessionRepository: ISessionRepository;
  reservationRepository: IReservationRepository;
  savePerson: SavePersonService;
  auditEventRepository: IAuditEventRepository;
}

export class UpdateClientService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ actor, id, data }: { actor: Express.Request["user"]; id: string; data: IUpdateClientDto }): Promise<{ client: Client }> {
    const { clientRepository, employeeRepository, userRepository, sessionRepository, reservationRepository, savePerson, auditEventRepository } = this.deps;

    const client = await clientRepository.runInTransaction(async (manager) => {
      const current = await clientRepository.findById(id, manager);
      if (!current) throw new AppError("Cliente não encontrado.", 404);

      const user = await userRepository.findByPersonId(current.personId, manager);
      if (current.active && !data.active && current.status === ClientStatus.APPROVED && user && (await reservationRepository.existsFutureBookingByUser(user.id, manager))) {
        throw new AppError("O cliente tem reservas futuras. Cancele-as antes de desativar.", 409);
      }

      const active = current.status === ClientStatus.APPROVED ? data.active : current.active;
      await savePerson.execute({ actor, data: data.person, personId: current.personId }, manager);
      await clientRepository.save(Object.assign(current, { team: data.team, active }), manager);

      const employee = await employeeRepository.findByPersonId(current.personId, manager);
      if (user && !employee?.active && user.active !== active) {
        user.active = active;
        await userRepository.save(user, manager);
        if (!active) await sessionRepository.deleteByUserId(user.id, manager);
      }

      await auditEventRepository.create({ actorId: actor.id, entityType: "person", entityId: current.personId, action: "CLIENT_UPDATED" }, manager);
      return (await clientRepository.findById(id, manager))!;
    });

    return { client };
  }
}
