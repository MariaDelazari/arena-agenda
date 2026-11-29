import bcrypt from "bcrypt";
import type { EntityManager } from "typeorm";
import { AppError } from "@/shared/errors/AppError";
import type { User } from "@/modules/users/domain/models/User";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import { assertSenhaForte } from "@/modules/users/domain/utils/password";

export class CreateLoginService {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute({ personId, email, password }: { personId: string; email: string; password: string }, manager: EntityManager): Promise<User> {
    const normalized = email.trim().toLowerCase();
    if (await this.userRepository.findByEmail(normalized, manager)) throw new AppError("Este email já está cadastrado.", 409);
    assertSenhaForte(password);
    return this.userRepository.create({ personId, email: normalized, passwordHash: await bcrypt.hash(password, 10) }, manager);
  }
}
