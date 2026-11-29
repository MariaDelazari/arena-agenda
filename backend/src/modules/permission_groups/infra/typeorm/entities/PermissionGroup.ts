import { Column, Entity, Unique } from "typeorm";
import { EntityDefault } from "@/shared/infra/typeorm/entities/EntityDefault";
import type { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import type { PermissionGroup as PermissionGroupModel } from "@/modules/permission_groups/domain/models/PermissionGroup";

@Entity("permission_groups")
@Unique("UQ_permission_groups_name", ["name"])
export class PermissionGroup extends EntityDefault implements PermissionGroupModel {
  @Column({ name: "name", type: "varchar", length: 100 })
  name: string;

  @Column({ name: "description", type: "varchar", length: 255, default: "" })
  description: string;

  @Column({ name: "active", type: "boolean", default: true })
  active: boolean;

  @Column({ name: "permissions", type: "jsonb", default: () => "'[]'" })
  permissions: Permissions[];
}
