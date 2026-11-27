import type { User } from "../../../users/domain/models/User";

export type AuditEntityType = "user" | "gym" | "reservation";

export class AuditEvent {
  id: string;
  actorId: string;
  actor?: User;
  entityType: AuditEntityType;
  entityId: string;
  action: string;
  details: Record<string, unknown>;
  createdAt: Date;
}
