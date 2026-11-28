import bcrypt from "bcrypt";
import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import { Role } from "@/modules/users/domain/enums/Role";
import type { User } from "@/modules/users/domain/models/User";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import { assertSenhaForte } from "@/modules/users/domain/utils/password";

interface IRequest {
  name: string;
  email: string;
  password: string;
  role?: Role;
  createdBy?: string;
}

export class CreateUserService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly auditEventRepository: IAuditEventRepository,
  ) {}

  async execute({ name, email, password, role = Role.USER, createdBy }: IRequest): Promise<{ user: User }> {
    const emailNormalizado = email.toLowerCase();

    if (await this.userRepository.findByEmail(emailNormalizado)) {
      throw new AppError("Este email já está cadastrado.", 409);
    }

    assertSenhaForte(password);
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await this.userRepository.runInTransaction(async (manager) => {
      const created = await this.userRepository.create({ name, email: emailNormalizado, passwordHash, role }, manager);
      await this.auditEventRepository.create(
        { actorId: createdBy ?? created.id, entityType: "user", entityId: created.id, action: createdBy ? "CREATED" : "REGISTER" },
        manager,
      );
      return created;
    });

    return { user };
  }
}
