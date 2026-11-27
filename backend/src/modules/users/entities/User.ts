import { Check, Column, Entity, Unique } from "typeorm";
import { TimestampedEntity } from "../../../shared/infra/typeorm/entities/TimestampedEntity";

export type Role = "ADMIN" | "USER";

@Entity("users")
@Unique("UQ_users_email", ["email"])
@Check("CK_users_role", `"role" IN ('ADMIN','USER')`)
export class User extends TimestampedEntity {
  @Column({ type: "varchar", length: 100 })
  name: string;

  @Column({ type: "varchar", length: 254 })
  email: string;

  @Column({ type: "varchar", length: 30, default: "" })
  phone: string;

  /** Hash bcrypt. Nunca é carregado, a menos que seja pedido explicitamente. */
  @Column({ name: "password_hash", type: "varchar", length: 100, select: false })
  passwordHash: string;

  @Column({ type: "varchar", length: 10, default: "USER" })
  role: Role;

  @Column({ type: "boolean", default: true })
  active: boolean;

  /** Garante que o hash da senha nunca seja enviado nas respostas da API. */
  toJSON() {
    const { passwordHash: _passwordHash, ...data } = this;
    return data;
  }
}
