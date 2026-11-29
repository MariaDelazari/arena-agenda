import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "@/modules/auth/domain/utils/tokens";
import { ACCESS_COOKIE } from "@/modules/auth/infra/http/cookies";
import { makeUserRepository } from "@/modules/users/infra/factories/makeUserRepository";

export async function ensureAuthenticated(request: Request, response: Response, next: NextFunction) {
  const token = verifyToken(request.cookies[ACCESS_COOKIE], "access");
  const repository = makeUserRepository();
  const user = token ? await repository.findById(token.userId) : null;
  const revoked = user?.passwordChangedAt && token!.issuedAt < user.passwordChangedAt.getTime();

  if (!user?.active || revoked) {
    return response.status(401).json({ status: "error", message: "Token inválido ou expirado." });
  }

  request.user = {
    id: user.id,
    personId: user.personId,
    name: user.person.name,
    email: user.email,
    permissions: await repository.findPermissions(user.personId),
  };

  return next();
}
