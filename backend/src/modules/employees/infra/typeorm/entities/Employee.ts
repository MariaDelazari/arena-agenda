import { Column, Entity, JoinColumn, ManyToOne, OneToOne, Unique } from "typeorm";
import { EntityDefault } from "@/shared/infra/typeorm/entities/EntityDefault";
import type { Employee as EmployeeModel } from "@/modules/employees/domain/models/Employee";
import { Person } from "@/modules/people/infra/typeorm/entities/Person";
import { PermissionGroup } from "@/modules/permission_groups/infra/typeorm/entities/PermissionGroup";
import type { User } from "@/modules/users/infra/typeorm/entities/User";

@Entity("employees")
@Unique("UQ_employees_person", ["personId"])
export class Employee extends EntityDefault implements EmployeeModel {
  @Column({ name: "person_id", type: "uuid" })
  personId: string;

  @OneToOne(() => Person, { eager: true, onDelete: "CASCADE" })
  @JoinColumn({ name: "person_id" })
  person: Person;

  @Column({ name: "permission_group_id", type: "uuid" })
  permissionGroupId: string;

  @ManyToOne(() => PermissionGroup, { eager: true, onDelete: "RESTRICT" })
  @JoinColumn({ name: "permission_group_id" })
  permissionGroup: PermissionGroup;

  @Column({ name: "hired_on", type: "date", nullable: true })
  hiredOn: string | null;

  @Column({ name: "active", type: "boolean", default: true })
  active: boolean;

  user?: User;
}
