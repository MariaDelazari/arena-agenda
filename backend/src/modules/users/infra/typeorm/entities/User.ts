import { Column, Entity, JoinColumn, OneToOne, Unique } from "typeorm";
import { EntityDefault } from "@/shared/infra/typeorm/entities/EntityDefault";
import { Person } from "@/modules/people/infra/typeorm/entities/Person";
import type { User as UserModel } from "@/modules/users/domain/models/User";

@Entity("users")
@Unique("UQ_users_email", ["email"])
@Unique("UQ_users_person", ["personId"])
export class User extends EntityDefault implements UserModel {
  @Column({ name: "person_id", type: "uuid" })
  personId: string;

  @OneToOne(() => Person, { eager: true, onDelete: "RESTRICT" })
  @JoinColumn({ name: "person_id" })
  person: Person;

  @Column({ name: "email", type: "varchar", length: 254 })
  email: string;

  @Column({ name: "password_hash", type: "varchar", length: 100 })
  passwordHash: string;

  @Column({ name: "password_changed_at", type: "timestamptz", nullable: true })
  passwordChangedAt: Date | null;

  @Column({ name: "active", type: "boolean", default: true })
  active: boolean;
}
