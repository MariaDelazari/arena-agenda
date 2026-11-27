import type { EntityManager } from "typeorm";
import type { ICreateAuditEventDto } from "../../application/dto/ICreateAuditEventDto";
import type { AuditEntityType, AuditEvent } from "../models/AuditEvent";

export interface IAuditEventRepository {
  /** Grava na mesma transação da operação auditada. */
  create(data: ICreateAuditEventDto, manager: EntityManager): Promise<AuditEvent>;
  findByEntity(entityType: AuditEntityType, entityId: string): Promise<AuditEvent[]>;
  findRecent(limit: number): Promise<AuditEvent[]>;
}
