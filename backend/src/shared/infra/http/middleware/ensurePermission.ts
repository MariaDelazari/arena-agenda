import type { NextFunction, Request, Response } from "express";
import type { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { hasPermission } from "@/modules/permission_groups/domain/utils/hasPermission";

export function ensurePermission(...required: Permissions[]) {
  return (request: Request, response: Response, next: NextFunction) => {
    if (!hasPermission(request.user, ...required)) {
      return response.status(403).json({ status: "error", message: "Você não possui permissão para realizar esta ação." });
    }
    return next();
  };
}
