import type { User } from "../modules/users/entities/User";

declare global {
  namespace Express {
    interface Request {
      /** Usuário autenticado, preenchido por ensureAuthenticated. */
      user: User;
    }
  }
}

export {};
