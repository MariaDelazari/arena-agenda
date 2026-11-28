import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { User } from "@/modules/users/domain/models/User";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";

interface IRequest {
  userId: string;
  name: string;
  phone: string;
}

export class UpdateProfileService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly auditEventRepository: IAuditEventRepository,
  ) {}

  async execute({ userId, name, phone }: IRequest): Promise<{ user: User }> {
    return this.userRepository.runInTransaction(async (manager) => {
      const user = await this.userRepository.findById(userId, manager);

      if (!user) throw new AppError("Usuário não encontrado.", 404);

      user.name = name;
      user.phone = phone;
      await this.userRepository.save(user, manager);
      await this.auditEventRepository.create({ actorId: userId, entityType: "user", entityId: userId, action: "PROFILE_UPDATED" }, manager);

      return { user };
    });
  }
}
