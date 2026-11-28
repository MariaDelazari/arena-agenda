import type { Role } from "../modules/users/domain/enums/Role";

declare global {
  namespace Express {
    interface Request {
      user: {
        id: string;
        name: string;
        email: string;
        role: Role;
      };
    }
  }
}

export {};
