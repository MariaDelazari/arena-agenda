import type { EntityManager } from "typeorm";
import type { ICreateAuditEventDto } from "@/modules/audit/application/dto/ICreateAuditEventDto";
import type { AuditEntityType, AuditEvent } from "../models/AuditEvent";

export interface IAuditEventRepository {
  create(data: ICreateAuditEventDto, manager: EntityManager): Promise<AuditEvent>;
  findByEntity(entityType: AuditEntityType, entityId: string): Promise<AuditEvent[]>;
  findRecent(limit: number): Promise<AuditEvent[]>;
}
