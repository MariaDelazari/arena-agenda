import type { User } from "@/modules/users/domain/models/User";

export class UserViewModel {
  static toHTTP(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      active: user.active,
    };
  }

  static toHTTPList(users: User[], meta: { page: number; limit: number; total: number }) {
    return { data: users.map(UserViewModel.toHTTP), meta };
  }
}
