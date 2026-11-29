import type { User } from "@/modules/users/domain/models/User";

export type AuditEntityType = "user" | "gym" | "reservation" | "permission_group" | "person";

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
