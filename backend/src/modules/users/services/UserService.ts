import { ILike, MoreThan } from "typeorm";
import { ensure } from "../../../shared/errors/AppError";
import { AppDataSource } from "../../../shared/infra/database/dataSource";
import { audit } from "../../audit/audit";
import { Session } from "../../auth/entities/Session";
import { Reservation } from "../../reservations/entities/Reservation";
import { User, type Role } from "../entities/User";

export class UserService {
  private readonly users = AppDataSource.getRepository(User);

  list(search: string): Promise<User[]> {
    const term = ILike(`%${search}%`);
    return this.users.find({ where: [{ name: term }, { email: term }], order: { name: "ASC" }, take: 500 });
  }

  async updateProfile(user: User, data: { name: string; phone: string }): Promise<User> {
    return AppDataSource.transaction(async (manager) => {
      await manager.update(User, user.id, data);
      await audit(manager, user.id, "user", user.id, "PROFILE_UPDATED");
      return manager.findOneByOrFail(User, { id: user.id });
    });
  }

  /** Altera perfil e situação de outra conta e encerra as sessões dela. */
  async updateAccess(admin: User, id: string, data: { role: Role; active: boolean }): Promise<User> {
    const target = await this.users.findOneBy({ id });
    ensure(target, "NOT_FOUND", "Usuário não encontrado.", 404);
    ensure(
      id !== admin.id || (data.role === "ADMIN" && data.active),
      "OWN_ADMIN",
      "Você não pode remover seu próprio acesso administrativo.",
      409,
    );

    return AppDataSource.transaction(async (manager) => {
      if (!data.active && target.active) {
        const hasFutureBookings = await manager.existsBy(Reservation, {
          userId: id,
          kind: "BOOKING",
          status: "CONFIRMED",
          startsAt: MoreThan(new Date()),
        });
        ensure(!hasFutureBookings, "USER_FUTURE_BOOKINGS", "O usuário tem reservas futuras. Cancele-as antes de inativar.", 409);
      }
      await manager.update(User, id, data);
      const hasActiveAdmin = await manager.existsBy(User, { role: "ADMIN", active: true });
      ensure(hasActiveAdmin, "LAST_ADMIN", "É necessário manter um administrador ativo.", 409);
      await manager.delete(Session, { userId: id });
      await audit(manager, admin.id, "user", id, "ACCESS_UPDATED", data);
      return manager.findOneByOrFail(User, { id });
    });
  }
}
