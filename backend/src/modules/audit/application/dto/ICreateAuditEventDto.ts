import type { AuditEntityType } from "../../domain/models/AuditEvent";

export interface ICreateAuditEventDto {
  actorId: string;
  entityType: AuditEntityType;
  entityId: string;
  action: string;
  details?: Record<string, unknown>;
}
