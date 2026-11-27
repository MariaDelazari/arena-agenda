import type { NextFunction, Request, Response } from "express";
import { ACCESS_COOKIE, verifyToken } from "../../../../modules/auth/tokens";
import { User } from "../../../../modules/users/entities/User";
import { ensure } from "../../../errors/AppError";
import { AppDataSource } from "../../database/dataSource";

/** Exige um token de acesso válido e um usuário ativo. */
export async function ensureAuthenticated(request: Request, _response: Response, next: NextFunction) {
  const userId = verifyToken(request.cookies[ACCESS_COOKIE], "access");
  const user = userId ? await AppDataSource.getRepository(User).findOneBy({ id: userId, active: true }) : null;
  ensure(user, "UNAUTHENTICATED", "Entre na sua conta para continuar.", 401);
  request.user = user;
  next();
}
