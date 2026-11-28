import type { User } from "@/modules/users/domain/models/User";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import type { IPaginatedResult, IPaginationDto } from "@/shared/dto/IPaginationDto";

export class FindUsersService {
  constructor(private readonly userRepository: IUserRepository) {}

  execute(filter: IPaginationDto & { search: string }): Promise<IPaginatedResult<User>> {
    return this.userRepository.findAll(filter);
  }
}
