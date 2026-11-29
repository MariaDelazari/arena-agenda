import bcrypt from "bcrypt";
import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { IPasswordResetRepository } from "@/modules/auth/domain/repositories/IPasswordResetRepository";
import type { ISessionRepository } from "@/modules/auth/domain/repositories/ISessionRepository";
import { hashToken } from "@/modules/auth/domain/utils/tokens";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import { assertSenhaForte } from "@/modules/users/domain/utils/password";

interface IDependencies {
  userRepository: IUserRepository;
  passwordResetRepository: IPasswordResetRepository;
  sessionRepository: ISessionRepository;
  auditEventRepository: IAuditEventRepository;
}

export class ResetPasswordService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ token, password }: { token: string; password: string }): Promise<void> {
    const { userRepository, passwordResetRepository, sessionRepository, auditEventRepository } = this.deps;
    assertSenhaForte(password);
    const passwordHash = await bcrypt.hash(password, 10);

    await userRepository.runInTransaction(async (manager) => {
      const reset = await passwordResetRepository.findValid(hashToken(token), manager);
      if (!reset) throw new AppError("O link de redefinição é inválido ou expirou. Peça um novo.", 400);

      const user = await userRepository.findById(reset.userId, manager);
      if (!user?.active) throw new AppError("O link de redefinição é inválido ou expirou. Peça um novo.", 400);

      user.passwordHash = passwordHash;
      user.passwordChangedAt = new Date();
      await userRepository.save(user, manager);
      await passwordResetRepository.markUsed(reset.tokenHash, manager);
      await sessionRepository.deleteByUserId(user.id, manager);
      await auditEventRepository.create({ actorId: user.id, entityType: "user", entityId: user.id, action: "PASSWORD_RESET" }, manager);
    });
  }
}
