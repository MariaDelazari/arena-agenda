import bcrypt from "bcrypt";
import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { ISessionRepository } from "@/modules/auth/domain/repositories/ISessionRepository";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import { assertSenhaForte } from "@/modules/users/domain/utils/password";

interface IRequest {
  userId: string;
  currentPassword: string;
  newPassword: string;
}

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
    user.passwordChangedAt = new Date();

    await this.userRepository.runInTransaction(async (manager) => {
      await this.userRepository.save(user, manager);
      await this.sessionRepository.deleteByUserId(userId, manager);
      await this.auditEventRepository.create({ actorId: userId, entityType: "user", entityId: userId, action: "PASSWORD_CHANGED" }, manager);
    });
  }
}
