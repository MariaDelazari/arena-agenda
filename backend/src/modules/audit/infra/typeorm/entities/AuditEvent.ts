import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "@/modules/users/infra/typeorm/entities/User";
import type { AuditEntityType, AuditEvent as AuditEventModel } from "@/modules/audit/domain/models/AuditEvent";

@Entity("audit_events")
@Index("IDX_audit_events_entity", ["entityType", "entityId", "createdAt"])
export class AuditEvent implements AuditEventModel {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "actor_id", type: "uuid" })
  actorId: string;

  @ManyToOne(() => User, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "actor_id" })
  actor?: User;

  @Column({ name: "entity_type", type: "varchar", length: 20 })
  entityType: AuditEntityType;

  @Column({ name: "entity_id", type: "uuid" })
  entityId: string;

  @Column({ name: "action", type: "varchar", length: 40 })
  action: string;

  @Column({ name: "details", type: "jsonb", default: {} })
  details: Record<string, unknown>;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;
}
