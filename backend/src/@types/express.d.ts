import type { Permissions } from "../modules/permission_groups/domain/enums/Permissions";

declare global {
  namespace Express {
    interface Request {
      user: {
        id: string;
        personId: string;
        name: string;
        email: string;
        permissions: Permissions[];
      };
    }
  }
}

export {};
