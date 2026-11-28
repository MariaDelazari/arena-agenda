import type { ISessionRepository } from "@/modules/auth/domain/repositories/ISessionRepository";
import { TypeOrmSessionRepository } from "../typeorm/repositories/TypeOrmSessionRepository";

export function makeSessionRepository(): ISessionRepository {
  return new TypeOrmSessionRepository();
}
