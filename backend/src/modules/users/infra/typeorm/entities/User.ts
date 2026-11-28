import { Check, Column, Entity, Unique } from "typeorm";
import { EntityDefault } from "@/shared/infra/typeorm/entities/EntityDefault";
import { Role } from "@/modules/users/domain/enums/Role";
import type { User as UserModel } from "@/modules/users/domain/models/User";

@Entity("users")
@Unique("UQ_users_email", ["email"])
@Check("CK_users_role", `"role" IN ('ADMIN','USER')`)
export class User extends EntityDefault implements UserModel {
  @Column({ name: "name", type: "varchar", length: 100 })
  name: string;

  @Column({ name: "email", type: "varchar", length: 254 })
  email: string;

  @Column({ name: "phone", type: "varchar", length: 30, default: "" })
  phone: string;

  @Column({ name: "password_hash", type: "varchar", length: 100 })
  passwordHash: string;

  @Column({ name: "role", type: "varchar", length: 10, default: Role.USER })
  role: Role;

  @Column({ name: "active", type: "boolean", default: true })
  active: boolean;
}
