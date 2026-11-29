import type { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import type { User } from "@/modules/users/domain/models/User";

export class UserViewModel {
  static toHTTP(user: User, permissions: Permissions[]) {
    return {
      id: user.id,
      name: user.person.name,
      email: user.email,
      phone: user.person.phone,
      permissions,
    };
  }
}
