import type { IPersonRepository } from "@/modules/people/domain/repositories/IPersonRepository";
import { TypeOrmPersonRepository } from "../typeorm/repositories/TypeOrmPersonRepository";

export function makePersonRepository(): IPersonRepository {
  return new TypeOrmPersonRepository();
}
