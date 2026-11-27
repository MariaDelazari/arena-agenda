import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../../../../modules/auth/domain/utils/tokens";
import { ACCESS_COOKIE } from "../../../../modules/auth/infra/http/cookies";
import { makeUserRepository } from "../../../../modules/users/infra/factories/makeUserRepository";

/** Exige um token de acesso válido e um usuário ativo (o papel é relido do banco a cada requisição). */
export async function ensureAuthenticated(request: Request, response: Response, next: NextFunction) {
  const userId = verifyToken(request.cookies[ACCESS_COOKIE], "access");
  const user = userId ? await makeUserRepository().findById(userId) : null;

  if (!user?.active) {
    return response.status(401).json({ status: "error", message: "Token inválido ou expirado." });
  }

  request.user = { id: user.id, name: user.name, email: user.email, role: user.role };

  return next();
}
