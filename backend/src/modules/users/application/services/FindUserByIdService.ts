import { AppError } from "@/shared/errors/AppError";
import type { User } from "@/modules/users/domain/models/User";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";

export class FindUserByIdService {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute({ id }: { id: string }): Promise<{ user: User }> {
    const user = await this.userRepository.findById(id);

    if (!user) throw new AppError("Usuário não encontrado.", 404);

    return { user };
  }
}
