import type { NextFunction, Request, Response } from "express";
import type { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { hasPermission } from "@/modules/permission_groups/domain/utils/hasPermission";

const forbidden = (response: Response) =>
  response.status(403).json({ status: "error", message: "Você não possui permissão para realizar esta ação." });

export function ensurePermission(...required: Permissions[]) {
  return (request: Request, response: Response, next: NextFunction) =>
    hasPermission(request.user, ...required) ? next() : forbidden(response);
}

export function ensureAnyPermission(...options: Permissions[]) {
  return (request: Request, response: Response, next: NextFunction) =>
    options.some((permission) => hasPermission(request.user, permission)) ? next() : forbidden(response);
}
