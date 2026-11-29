import type { PermissionGroup } from "@/modules/permission_groups/domain/models/PermissionGroup";

export class PermissionGroupViewModel {
  static toHTTP(group: PermissionGroup & { employees?: number }) {
    return {
      id: group.id,
      name: group.name,
      description: group.description,
      active: group.active,
      permissions: group.permissions,
      employees: group.employees,
    };
  }
}
