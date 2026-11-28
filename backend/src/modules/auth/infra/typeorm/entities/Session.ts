import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { User } from "@/modules/users/infra/typeorm/entities/User";
import type { Session as SessionModel } from "@/modules/auth/domain/models/Session";

@Entity("sessions")
export class Session implements SessionModel {
  @PrimaryColumn({ name: "token_hash", type: "varchar", length: 64 })
  tokenHash: string;

  @Index("IDX_sessions_user")
  @Column({ name: "user_id", type: "uuid" })
  userId: string;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column({ name: "expires_at", type: "timestamptz" })
  expiresAt: Date;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;
}
