import type { IAuditEventRepository } from "../../domain/repositories/IAuditEventRepository";
import { TypeOrmAuditEventRepository } from "../typeorm/repositories/TypeOrmAuditEventRepository";

export function makeAuditEventRepository(): IAuditEventRepository {
  return new TypeOrmAuditEventRepository();
}
