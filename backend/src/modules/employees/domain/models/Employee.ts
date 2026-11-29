import type { Person } from "@/modules/people/domain/models/Person";
import type { PermissionGroup } from "@/modules/permission_groups/domain/models/PermissionGroup";
import type { User } from "@/modules/users/domain/models/User";

export class Employee {
  id: string;
  personId: string;
  person: Person;
  permissionGroupId: string;
  permissionGroup: PermissionGroup;
  hiredOn: string | null;
  active: boolean;
  user?: User;
  createdAt: Date;
  updatedAt: Date;
}
