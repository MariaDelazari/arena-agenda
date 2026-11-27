import type { NextFunction, Request, Response } from "express";
import { ensure } from "../../../errors/AppError";

/** Deve ser usado depois de ensureAuthenticated. */
export function ensureAdmin(request: Request, _response: Response, next: NextFunction) {
  ensure(request.user.role === "ADMIN", "FORBIDDEN", "Esta operação exige permissão de administrador.", 403);
  next();
}
