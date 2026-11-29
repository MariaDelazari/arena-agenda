import type { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";

export interface IPermissionGroupDto {
  name: string;
  description: string;
  active: boolean;
  permissions: Permissions[];
}
