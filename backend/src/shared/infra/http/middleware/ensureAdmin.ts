import type { NextFunction, Request, Response } from "express";
import { Role } from "../../../../modules/users/domain/enums/Role";

/** Restringe a rota a administradores. Use depois de ensureAuthenticated. */
export function ensureAdmin(request: Request, response: Response, next: NextFunction) {
  if (request.user.role !== Role.ADMIN) {
    return response.status(403).json({ status: "error", message: "Você não possui permissão para realizar esta ação." });
  }

  return next();
}
