import type { IClientRepository } from "@/modules/clients/domain/repositories/IClientRepository";
import { TypeOrmClientRepository } from "../typeorm/repositories/TypeOrmClientRepository";

export function makeClientRepository(): IClientRepository {
  return new TypeOrmClientRepository();
}
