import type { EntityManager } from "typeorm";
import { AuditEvent } from "./entities/AuditEvent";

/** Registra uma operação na mesma transação da alteração auditada. */
export function audit(
  manager: EntityManager,
  actorId: string,
  entityType: "user" | "gym" | "reservation",
  entityId: string,
  action: string,
  details: Record<string, unknown> = {},
): Promise<AuditEvent> {
  return manager.save(manager.create(AuditEvent, { actorId, entityType, entityId, action, details }));
}
