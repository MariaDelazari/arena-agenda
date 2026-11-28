import type { EntityManager } from "typeorm";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { ICreateAuditEventDto } from "@/modules/audit/application/dto/ICreateAuditEventDto";
import type { AuditEntityType } from "@/modules/audit/domain/models/AuditEvent";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import { AuditEvent } from "../entities/AuditEvent";

export class TypeOrmAuditEventRepository implements IAuditEventRepository {
  private readonly repository = postgresConnection.getRepository(AuditEvent);

  create(data: ICreateAuditEventDto, manager: EntityManager): Promise<AuditEvent> {
    const repository = manager.getRepository(AuditEvent);
    return repository.save(repository.create(data));
  }

  findByEntity(entityType: AuditEntityType, entityId: string): Promise<AuditEvent[]> {
    return this.repository.find({ where: { entityType, entityId }, relations: { actor: true }, order: { createdAt: "ASC" } });
  }

  findRecent(limit: number): Promise<AuditEvent[]> {
    return this.repository.find({ relations: { actor: true }, order: { createdAt: "DESC" }, take: limit });
  }
}
