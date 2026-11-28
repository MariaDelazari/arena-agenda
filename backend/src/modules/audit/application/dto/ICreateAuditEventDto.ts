import type { AuditEntityType } from "@/modules/audit/domain/models/AuditEvent";

export interface ICreateAuditEventDto {
  actorId: string;
  entityType: AuditEntityType;
  entityId: string;
  action: string;
  details?: Record<string, unknown>;
}
