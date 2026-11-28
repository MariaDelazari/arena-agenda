import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { ISessionRepository } from "@/modules/auth/domain/repositories/ISessionRepository";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import { Role } from "@/modules/users/domain/enums/Role";
import type { User } from "@/modules/users/domain/models/User";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";

interface IRequest {
  adminId: string;
  userId: string;
  role: Role;
  active: boolean;
}

interface IDependencies {
  userRepository: IUserRepository;
  sessionRepository: ISessionRepository;
  reservationRepository: IReservationRepository;
  auditEventRepository: IAuditEventRepository;
}

export class UpdateUserAccessService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ adminId, userId, role, active }: IRequest): Promise<{ user: User }> {
    const { userRepository, sessionRepository, reservationRepository, auditEventRepository } = this.deps;

    if (userId === adminId && (role !== Role.ADMIN || !active)) {
      throw new AppError("Você não pode remover seu próprio acesso administrativo.", 409);
    }

    return userRepository.runInTransaction(async (manager) => {
      const user = await userRepository.findById(userId, manager);

      if (!user) throw new AppError("Usuário não encontrado.", 404);

      if (user.active && !active && (await reservationRepository.existsFutureBookingByUser(userId, manager))) {
        throw new AppError("O usuário tem reservas futuras. Cancele-as antes de inativar.", 409);
      }

      user.role = role;
      user.active = active;
      await userRepository.save(user, manager);

      if (!(await userRepository.existsActiveAdmin(manager))) {
        throw new AppError("É necessário manter um administrador ativo.", 409);
      }

      await sessionRepository.deleteByUserId(userId, manager);
      await auditEventRepository.create(
        { actorId: adminId, entityType: "user", entityId: userId, action: "ACCESS_UPDATED", details: { role, active } },
        manager,
      );

      return { user };
    });
  }
}
