import type { Permissions } from "../enums/Permissions";

export class PermissionGroup {
  id: string;
  name: string;
  description: string;
  active: boolean;
  permissions: Permissions[];
  createdAt: Date;
  updatedAt: Date;
}
