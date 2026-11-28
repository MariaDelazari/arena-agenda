import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import { TypeOrmUserRepository } from "../typeorm/repositories/TypeOrmUserRepository";

export function makeUserRepository(): IUserRepository {
  return new TypeOrmUserRepository();
}
