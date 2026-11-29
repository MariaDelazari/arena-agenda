import type { IPasswordResetRepository } from "@/modules/auth/domain/repositories/IPasswordResetRepository";
import { TypeOrmPasswordResetRepository } from "../typeorm/repositories/TypeOrmPasswordResetRepository";

export function makePasswordResetRepository(): IPasswordResetRepository {
  return new TypeOrmPasswordResetRepository();
}
