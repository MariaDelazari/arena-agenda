import type { IRequestLogRepository } from "@/modules/logs/domain/repositories/IRequestLogRepository";
import { TypeOrmRequestLogRepository } from "../typeorm/repositories/TypeOrmRequestLogRepository";

export function makeRequestLogRepository(): IRequestLogRepository {
  return new TypeOrmRequestLogRepository();
}
