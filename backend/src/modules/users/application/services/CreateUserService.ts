import bcrypt from "bcrypt";
import { AppError } from "../../../../shared/errors/AppError";
import type { IAuditEventRepository } from "../../../audit/domain/repositories/IAuditEventRepository";
import { Role } from "../../domain/enums/Role";
import type { User } from "../../domain/models/User";
import type { IUserRepository } from "../../domain/repositories/IUserRepository";
import { assertSenhaForte } from "../../domain/utils/password";

interface IRequest {
  name: string;
  email: string;
  password: string;
}

/** Cadastro público: toda conta nova é de usuário comum. */
export class CreateUserService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly auditEventRepository: IAuditEventRepository,
  ) {}

  async execute({ name, email, password }: IRequest): Promise<{ user: User }> {
    const emailNormalizado = email.toLowerCase();

    if (await this.userRepository.findByEmail(emailNormalizado)) {
      throw new AppError("Este email já está cadastrado. Faça login.", 409);
    }

    assertSenhaForte(password);
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await this.userRepository.runInTransaction(async (manager) => {
      const created = await this.userRepository.create({ name, email: emailNormalizado, passwordHash, role: Role.USER }, manager);
      await this.auditEventRepository.create({ actorId: created.id, entityType: "user", entityId: created.id, action: "REGISTER" }, manager);
      return created;
    });

    return { user };
  }
}
