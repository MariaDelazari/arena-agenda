import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "../../users/entities/User";

/** Registro das operações feitas no sistema. Não guarda senhas nem tokens. */
@Entity("audit_events")
@Index("IDX_audit_events_entity", ["entityType", "entityId", "createdAt"])
export class AuditEvent {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "actor_id", type: "uuid" })
  actorId: string;

  @ManyToOne(() => User, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "actor_id" })
  actor: User;

  @Column({ name: "entity_type", type: "varchar", length: 20 })
  entityType: string;

  @Column({ name: "entity_id", type: "uuid" })
  entityId: string;

  @Column({ type: "varchar", length: 40 })
  action: string;

  @Column({ type: "jsonb", default: {} })
  details: Record<string, unknown>;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;
}
