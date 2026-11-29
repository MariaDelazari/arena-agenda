import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import type { PasswordReset as PasswordResetModel } from "@/modules/auth/domain/models/PasswordReset";
import { User } from "@/modules/users/infra/typeorm/entities/User";

@Entity("password_resets")
@Index("IDX_password_resets_user", ["userId"])
export class PasswordReset implements PasswordResetModel {
  @PrimaryColumn({ name: "token_hash", type: "varchar", length: 64 })
  tokenHash: string;

  @Column({ name: "user_id", type: "uuid" })
  userId: string;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user?: User;

  @Column({ name: "expires_at", type: "timestamptz" })
  expiresAt: Date;

  @Column({ name: "used_at", type: "timestamptz", nullable: true })
  usedAt: Date | null;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;
}
