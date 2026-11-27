import { createHash, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { jwtConfig } from "../../../../config/jwtConfig";

export type TokenType = "access" | "refresh";

export interface ITokens {
  accessToken: string;
  refreshToken: string;
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function sign(userId: string, typ: TokenType, expiresIn: number): string {
  // jwtid torna cada token único, mesmo se emitido no mesmo segundo.
  return jwt.sign({ typ }, jwtConfig.secret, { subject: userId, expiresIn, jwtid: randomUUID() });
}

export function createTokens(userId: string): ITokens {
  return {
    accessToken: sign(userId, "access", jwtConfig.accessExpiresInSeconds),
    refreshToken: sign(userId, "refresh", jwtConfig.refreshExpiresInSeconds),
  };
}

/** Retorna o id do usuário, ou null se o token for inválido, expirado ou de outro tipo. */
export function verifyToken(token: string | undefined, typ: TokenType): string | null {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, jwtConfig.secret) as jwt.JwtPayload;
    return payload.typ === typ && payload.sub ? payload.sub : null;
  } catch {
    return null;
  }
}
