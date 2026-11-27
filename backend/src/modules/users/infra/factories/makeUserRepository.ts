import type { IUserRepository } from "../../domain/repositories/IUserRepository";
import { TypeOrmUserRepository } from "../typeorm/repositories/TypeOrmUserRepository";

export function makeUserRepository(): IUserRepository {
  return new TypeOrmUserRepository();
}
