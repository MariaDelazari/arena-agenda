import type { User } from "../../domain/models/User";
import type { IUserRepository } from "../../domain/repositories/IUserRepository";

export class FindUsersService {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute({ search }: { search: string }): Promise<{ users: User[] }> {
    return { users: await this.userRepository.findAll(search) };
  }
}
