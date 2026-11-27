import type { AuditEntityType } from "../../domain/models/AuditEvent";

export interface ICreateAuditEventDto {
  actorId: string;
  entityType: AuditEntityType;
  entityId: string;
  action: string;
  /** Somente dados de negócio; nunca senhas ou tokens. */
  details?: Record<string, unknown>;
}
