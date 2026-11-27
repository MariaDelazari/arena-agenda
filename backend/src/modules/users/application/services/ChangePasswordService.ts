import bcrypt from "bcrypt";
import { AppError } from "../../../../shared/errors/AppError";
import type { IAuditEventRepository } from "../../../audit/domain/repositories/IAuditEventRepository";
import type { ISessionRepository } from "../../../auth/domain/repositories/ISessionRepository";
import type { IUserRepository } from "../../domain/repositories/IUserRepository";
import { assertSenhaForte } from "../../domain/utils/password";

interface IRequest {
  userId: string;
  currentPassword: string;
  newPassword: string;
}

/** Altera a senha e encerra todas as sessões do usuário. */
export class ChangePasswordService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly sessionRepository: ISessionRepository,
    private readonly auditEventRepository: IAuditEventRepository,
  ) {}

  async execute({ userId, currentPassword, newPassword }: IRequest): Promise<void> {
    const user = await this.userRepository.findById(userId);

    if (!user) throw new AppError("Usuário não encontrado.", 404);

    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      throw new AppError("Senha atual incorreta.", 400);
    }

    assertSenhaForte(newPassword);
    user.passwordHash = await bcrypt.hash(newPassword, 10);

    await this.userRepository.runInTransaction(async (manager) => {
      await this.userRepository.save(user, manager);
      await this.sessionRepository.deleteByUserId(userId, manager);
      await this.auditEventRepository.create({ actorId: userId, entityType: "user", entityId: userId, action: "PASSWORD_CHANGED" }, manager);
    });
  }
}
