import type { User } from "../../../domain/models/User";

/** Resposta pública do usuário: nunca inclui o hash da senha. */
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
}
